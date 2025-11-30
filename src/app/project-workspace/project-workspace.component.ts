import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Project, Task, TaskStatus } from '../../models/project-plan.model';
import { ProjectService } from '../../services/project.service';
import { translations } from '../../i18n';
import { filter } from 'rxjs';

type Language = 'en' | 'ar';

@Component({
  selector: 'app-project-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-workspace.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectWorkspaceComponent {
  private projectService = inject(ProjectService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  lang: WritableSignal<Language> = signal('ar');
  project: WritableSignal<Project | null> = signal(null);
  
  // --- Task Side Panel State ---
  selectedTask: WritableSignal<Task | null> = signal(null);
  tempTaskDetails: WritableSignal<{title: string; description: string; durationDays: number; status: TaskStatus} | null> = signal(null);
  tempDependencies: WritableSignal<Set<number>> = signal(new Set());
  
  // --- Kanban Drag and Drop State ---
  draggingTaskId: WritableSignal<number | null> = signal(null);
  dragOverTaskId: WritableSignal<number | null> = signal(null);
  dragOverModule: WritableSignal<string | null> = signal(null);

  // --- Timeline Resize State ---
  resizingTask: WritableSignal<{ task: Task; initialX: number; initialDuration: number; timelineWidth: number } | null> = signal(null);

  taskStatuses: TaskStatus[] = ['To Do', 'In Progress', 'Done'];
  t = computed(() => translations[this.lang()]);
  
  kanbanData = computed(() => {
    const proj = this.project();
    if (!proj || !proj.plan.actionableTasks || !proj.plan.suggestedModules) return [];

    return proj.plan.suggestedModules.map(moduleName => ({
      moduleName,
      tasks: proj.plan.actionableTasks.filter(task => task.module === moduleName)
    }));
  });
  
  totalProjectDays = computed(() => {
    const proj = this.project();
    if (!proj) return 0;
    const endDays = proj.plan.actionableTasks.map(task => this.calculateTaskEndDay(task.id, proj.plan.actionableTasks));
    return Math.max(0, ...endDays);
  });

  taskPositions = computed(() => {
      const proj = this.project();
      if (!proj) return new Map();
      const positions = new Map<number, {start: number, duration: number}>();
      proj.plan.actionableTasks.forEach(task => {
        const startDay = this.calculateTaskStartDay(task.id, proj.plan.actionableTasks);
        positions.set(task.id, { start: startDay, duration: task.durationDays });
      });
      return positions;
  });

  taskDependentsMap = computed(() => {
    const proj = this.project();
    if (!proj) return new Map<number, number[]>();

    const dependentsMap = new Map<number, number[]>();
    for (const task of proj.plan.actionableTasks) {
        for (const depId of task.dependencies) {
            if (!dependentsMap.has(depId)) {
                dependentsMap.set(depId, []);
            }
            dependentsMap.get(depId)!.push(task.id);
        }
    }
    return dependentsMap;
  });

  constructor() {
     effect(() => {
      document.body.dir = this.lang() === 'ar' ? 'rtl' : 'ltr';
    });

    this.route.paramMap.subscribe(params => {
      const projectId = params.get('id');
      if (projectId) {
        const foundProject = this.projectService.getProject(projectId);
        if (foundProject) {
          this.project.set(foundProject);
        } else {
          this.router.navigate(['/new-project']);
        }
      }
    });
  }

  // --- Task Side Panel Methods ---
  selectTask(taskToSelect: Task): void {
    this.selectedTask.set(taskToSelect);
    this.tempTaskDetails.set({
      title: taskToSelect.title,
      description: taskToSelect.description,
      durationDays: taskToSelect.durationDays,
      status: taskToSelect.status,
    });
    this.tempDependencies.set(new Set(taskToSelect.dependencies));
  }

  deselectTask(): void {
    this.selectedTask.set(null);
    this.tempTaskDetails.set(null);
    this.tempDependencies.set(new Set());
  }

  saveTaskChanges(): void {
    const taskToUpdate = this.selectedTask();
    const details = this.tempTaskDetails();
    const currentProject = this.project();
    if (!taskToUpdate || !details || !currentProject) return;

    const updatedTasks = currentProject.plan.actionableTasks.map(task => {
      if (task.id === taskToUpdate.id) {
        return {
          ...task,
          ...details,
          dependencies: Array.from(this.tempDependencies())
        };
      }
      return task;
    });
    
    const updatedProject: Project = {
      ...currentProject,
      plan: { ...currentProject.plan, actionableTasks: updatedTasks }
    };

    this.project.set(updatedProject);
    this.projectService.updateProject(updatedProject);
    this.deselectTask();
  }
  
  onDependencyChange(taskId: number, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.tempDependencies.update(deps => {
      if (isChecked) {
        deps.add(taskId);
      } else {
        deps.delete(taskId);
      }
      return new Set(deps);
    });
  }
  
  // --- Kanban Drag and Drop Methods ---
  onDragStart(event: DragEvent, task: Task): void {
    event.dataTransfer?.setData('text/plain', task.id.toString());
    this.draggingTaskId.set(task.id);
  }

  onDragEnd(): void {
    this.draggingTaskId.set(null);
    this.dragOverTaskId.set(null);
    this.dragOverModule.set(null);
  }
  
  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }
  
  onDragEnterTask(event: DragEvent, task: Task): void {
    event.stopPropagation();
    if (this.draggingTaskId() !== task.id) {
      this.dragOverTaskId.set(task.id);
    }
  }

  onDragEnterColumn(moduleName: string): void {
    this.dragOverTaskId.set(null);
    this.dragOverModule.set(moduleName);
  }

  onDrop(event: DragEvent, targetModule: string): void {
    event.preventDefault();
    event.stopPropagation();
    const draggedTaskId = this.draggingTaskId();
    const currentProject = this.project();

    if (draggedTaskId === null || !currentProject) {
      this.onDragEnd();
      return;
    }

    let tasks = [...currentProject.plan.actionableTasks];
    const draggedTaskIndex = tasks.findIndex(t => t.id === draggedTaskId);
    if (draggedTaskIndex === -1) return;

    const [draggedTask] = tasks.splice(draggedTaskIndex, 1);
    draggedTask.module = targetModule;

    const dropTargetId = this.dragOverTaskId();
    if (dropTargetId !== null && dropTargetId !== draggedTaskId) {
      const dropTargetIndex = tasks.findIndex(t => t.id === dropTargetId);
      if (dropTargetIndex !== -1) {
        tasks.splice(dropTargetIndex, 0, draggedTask);
      } else {
        tasks.push(draggedTask);
      }
    } else {
      let lastTaskOfModuleIndex = -1;
      for (let i = tasks.length - 1; i >= 0; i--) {
        if (tasks[i].module === targetModule) {
          lastTaskOfModuleIndex = i;
          break;
        }
      }
      if (lastTaskOfModuleIndex !== -1) {
        tasks.splice(lastTaskOfModuleIndex + 1, 0, draggedTask);
      } else {
        tasks.push(draggedTask);
      }
    }
    
    const updatedProject = {...currentProject, plan: {...currentProject.plan, actionableTasks: tasks}};
    this.project.set(updatedProject);
    this.projectService.updateProject(updatedProject);

    this.onDragEnd();
  }

  // --- Timeline Resize Methods ---
  onResizeStart(event: DragEvent, task: Task, timelineWidth: number): void {
    event.stopPropagation();
    this.resizingTask.set({ 
      task, 
      initialX: event.clientX, 
      initialDuration: task.durationDays,
      timelineWidth
    });
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
    event.dataTransfer?.setDragImage(img, 0, 0);
  }

  onResize(event: DragEvent): void {
    const resizeState = this.resizingTask();
    if (!resizeState || event.clientX === 0) return;

    const deltaX = event.clientX - resizeState.initialX;
    const totalDays = this.totalProjectDays();
    if (totalDays === 0) return;
    
    const pixelsPerDay = resizeState.timelineWidth / totalDays;
    const deltaDays = Math.round(deltaX / pixelsPerDay);
    
    const newDuration = Math.max(1, resizeState.initialDuration + deltaDays);

    this.project.update(proj => {
        if (!proj) return null;
        const updatedTasks = proj.plan.actionableTasks.map(t => 
            t.id === resizeState.task.id ? { ...t, durationDays: newDuration } : t
        );
        return { ...proj, plan: { ...proj.plan, actionableTasks: updatedTasks } };
    });
  }

  onResizeEnd(): void {
    const currentProject = this.project();
    if (currentProject) {
        this.projectService.updateProject(currentProject);
    }
    this.resizingTask.set(null);
  }

  // --- Timeline Calculation Methods ---
  private calculateTaskStartDay(taskId: number, tasks: Task[]): number {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return 1;

    if (task.dependencies.length === 0) {
      return 1;
    }

    const endDaysOfDeps = task.dependencies.map(depId => this.calculateTaskEndDay(depId, tasks));
    return Math.max(1, ...endDaysOfDeps) + 1;
  }
  
  private calculateTaskEndDay(taskId: number, tasks: Task[]): number {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return 0;
    
    return this.calculateTaskStartDay(taskId, tasks) + task.durationDays - 1;
  }
}
