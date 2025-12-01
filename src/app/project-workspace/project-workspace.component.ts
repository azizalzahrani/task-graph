import { ChangeDetectionStrategy, Component, computed, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Project, Task, TaskStatus } from '../../models/project-plan.model';
import { ProjectService } from '../../services/project.service';
import { LanguageService } from '../../services/language.service';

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
  private languageService = inject(LanguageService);

  lang = this.languageService.lang;
  project: WritableSignal<Project | null> = signal(null);
  
  // --- Task Side Panel State ---
  selectedTask: WritableSignal<Task | null> = signal(null);
  tempTaskDetails: WritableSignal<{title: string; description: string; durationDays: number; status: TaskStatus} | null> = signal(null);
  tempDependencies: WritableSignal<Set<number>> = signal(new Set());
  
  // --- Kanban Drag and Drop State ---
  draggingTaskId: WritableSignal<number | null> = signal(null);
  dragOverTaskId: WritableSignal<number | null> = signal(null);
  dragOverModule: WritableSignal<string | null> = signal(null);

  // --- Completion Animation State ---
  justCompletedTaskIds: WritableSignal<Set<number>> = signal(new Set());

  taskStatuses: TaskStatus[] = ['To Do', 'In Progress', 'Done'];
  t = this.languageService.t;
  
  kanbanData = computed(() => {
    const proj = this.project();
    if (!proj || !proj.plan.actionableTasks || !proj.plan.suggestedModules) return [];

    return proj.plan.suggestedModules.map(moduleName => ({
      moduleName,
      tasks: proj.plan.actionableTasks.filter(task => task.module === moduleName)
    }));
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

  private triggerCompletionAnimation(taskId: number): void {
    this.justCompletedTaskIds.update(ids => {
      ids.add(taskId);
      return new Set(ids);
    });
    setTimeout(() => {
      this.justCompletedTaskIds.update(ids => {
        ids.delete(taskId);
        return new Set(ids);
      });
    }, 1500); // Must match animation duration in CSS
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

    const statusChangedToDone = taskToUpdate.status !== 'Done' && details.status === 'Done';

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
    
    if (statusChangedToDone) {
        this.triggerCompletionAnimation(taskToUpdate.id);
    }
    this.deselectTask();
  }
  
  markTaskAsDone(): void {
    const taskToUpdate = this.selectedTask();
    const currentProject = this.project();
    if (!taskToUpdate || !currentProject) return;

    if (taskToUpdate.status === 'Done') {
        this.deselectTask();
        return;
    }

    const updatedTasks = currentProject.plan.actionableTasks.map(task => {
      if (task.id === taskToUpdate.id) {
        return { ...task, status: 'Done' as TaskStatus };
      }
      return task;
    });
    
    const updatedProject: Project = {
      ...currentProject,
      plan: { ...currentProject.plan, actionableTasks: updatedTasks }
    };

    this.project.set(updatedProject);
    this.projectService.updateProject(updatedProject);
    this.triggerCompletionAnimation(taskToUpdate.id);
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
}