import { ChangeDetectionStrategy, Component, inject, signal, WritableSignal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { GeminiService } from './services/gemini.service';
import { ProjectPlan, Task, TaskStatus } from './models/project-plan.model';
import { translations } from './i18n';

type Language = 'en' | 'ar';
type ViewState = 'input' | 'plan';

interface ProjectTemplate {
  id: keyof typeof translations['en']['templates'];
  content: {
    en: string;
    ar: string;
  };
}

const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saudiGovApp',
    content: {
      en: `I need to plan a project for a new full-stack application for a Saudi government agency.
Key requirements:
- Frontend must be built with Next.js for performance and SEO.
- Backend services will be hosted on Azure, utilizing Azure Functions and Cosmos DB.
- The application must comply with Saudi Data and AI Authority (SDAIA) and National Data Management Office (NDMO) regulations.
- All user data must be hosted within data centers located in Saudi Arabia.
- The UI/UX needs to be modern, accessible, and fully bilingual (Arabic/English).
- Authentication must be integrated with the National Single Sign-On (Nafath).`,
      ar: `أحتاج إلى تخطيط مشروع لتطبيق جديد متكامل (full-stack) لهيئة حكومية سعودية.
المتطلبات الرئيسية:
- الواجهة الأمامية يجب أن تُبنى باستخدام Next.js لتحقيق أفضل أداء وتهيئة لمحركات البحث.
- خدمات الواجهة الخلفية ستستضاف على Azure، باستخدام Azure Functions و Cosmos DB.
- يجب أن يمتثل التطبيق للوائح الهيئة السعودية للبيانات والذكاء الاصطناعي (SDAIA) ومكتب إدارة البيانات الوطنية (NDMO).
- يجب استضافة جميع بيانات المستخدمين داخل مراكز بيانات تقع في المملكة العربية السعودية.
- يجب أن تكون واجهة المستخدم وتجربة المستخدم حديثة، سهلة الوصول، وثنائية اللغة بالكامل (عربي/إنجليزي).
- يجب دمج المصادقة مع النفاذ الوطني الموحد (نفـاذ).`
    }
  },
  {
    id: 'angularMigration',
    content: {
      en: `Project plan to migrate an existing enterprise legacy application's frontend to modern Angular.
Project scope:
- Upgrade from an old version of AngularJS to the latest Angular with standalone components.
- The application is complex with over 100 components and multiple feature modules.
- Refactor state management to use signals instead of NgRx.
- The backend API will remain the same. The goal is a like-for-like frontend replacement with improved performance and maintainability.
- The infrastructure is hosted on Google Cloud Platform (GCP).
- We need to ensure minimal disruption to existing users during the rollout.`,
      ar: `خطة مشروع لترحيل الواجهة الأمامية لتطبيق مؤسسي قديم إلى Angular الحديث.
نطاق المشروع:
- الترقية من إصدار قديم لـ AngularJS إلى أحدث إصدار من Angular مع المكونات المستقلة (standalone components).
- التطبيق معقد ويحتوي على أكثر من 100 مكون ووحدات ميزات متعددة.
- إعادة هيكلة إدارة الحالة (state management) لاستخدام signals بدلاً من NgRx.
- ستبقى واجهة برمجة التطبيقات الخلفية (backend API) كما هي. الهدف هو استبدال الواجهة الأمامية بواجهة مطابقة مع تحسين الأداء وقابلية الصيانة.
- البنية التحتية مستضافة على Google Cloud Platform (GCP).
- نحتاج إلى ضمان الحد الأدنى من التعطيل للمستخدمين الحاليين أثناء عملية الإطلاق.`
    }
  },
  {
    id: 'serverlessApi',
    content: {
      en: `I'm designing a new backend for a mobile application using a serverless microservices architecture on AWS.
Technical specifications:
- The architecture will be built using AWS Lambda, API Gateway, and DynamoDB.
- It needs to be highly scalable to handle potentially millions of users.
- This is a non-government, consumer-facing application.
- Key microservices to plan for include: User Authentication, Profile Management, and a real-time notification service.
- The project involves setting up CI/CD pipelines using AWS CodePipeline for automated deployments.
- The API needs to be secure, well-documented, and cost-effective.`,
      ar: `أقوم بتصميم واجهة خلفية جديدة لتطبيق جوال باستخدام بنية الخدمات المصغرة بدون خوادم (serverless microservices) على AWS.
المواصفات الفنية:
- سيتم بناء البنية باستخدام AWS Lambda و API Gateway و DynamoDB.
- يجب أن تكون قابلة للتوسع بشكل كبير للتعامل مع ملايين المستخدمين المحتملين.
- هذا تطبيق موجه للمستهلكين وغير حكومي.
- الخدمات المصغرة الرئيسية التي يجب التخطيط لها تشمل: مصادقة المستخدمين، إدارة الملفات الشخصية، وخدمة إشعارات في الوقت الفعلي.
- يتضمن المشروع إعداد خطوط أنابيب CI/CD باستخدام AWS CodePipeline للنشر التلقائي.
- يجب أن تكون واجهة برمجة التطبيقات آمنة، موثقة جيدًا، وفعالة من حيث التكلفة.`
    }
  }
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private geminiService = inject(GeminiService);
  
  lang: WritableSignal<Language> = signal('ar');
  viewState: WritableSignal<ViewState> = signal('input');
  idea: WritableSignal<string> = signal('');
  projectPlan: WritableSignal<ProjectPlan | null> = signal(null);
  isLoading: WritableSignal<boolean> = signal(false);
  error: WritableSignal<string | null> = signal(null);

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
  templates = PROJECT_TEMPLATES;
  t = computed(() => translations[this.lang()]);
  
  kanbanData = computed(() => {
    const plan = this.projectPlan();
    if (!plan || !plan.actionableTasks || !plan.suggestedModules) return [];

    return plan.suggestedModules.map(moduleName => ({
      moduleName,
      tasks: plan.actionableTasks.filter(task => task.module === moduleName)
    }));
  });
  
  totalProjectDays = computed(() => {
    const plan = this.projectPlan();
    if (!plan || !plan.actionableTasks) return 0;
    // Recalculate end days for all tasks to find the max
    const endDays = plan.actionableTasks.map(task => this.calculateTaskEndDay(task.id, plan.actionableTasks));
    return Math.max(0, ...endDays);
  });

  taskPositions = computed(() => {
      const plan = this.projectPlan();
      if (!plan || !plan.actionableTasks) return new Map();
      const positions = new Map<number, {start: number, duration: number}>();
      plan.actionableTasks.forEach(task => {
        const startDay = this.calculateTaskStartDay(task.id, plan.actionableTasks);
        positions.set(task.id, { start: startDay, duration: task.durationDays });
      });
      return positions;
  });

  taskDependentsMap = computed(() => {
    const plan = this.projectPlan();
    if (!plan || !plan.actionableTasks) return new Map<number, number[]>();

    const dependentsMap = new Map<number, number[]>();
    for (const task of plan.actionableTasks) {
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
      const currentLang = this.lang();
      const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLang;
      document.documentElement.dir = dir;
      document.body.dir = dir;
    });
  }

  setLanguage(language: Language): void {
    const oldLang = this.lang();
    if (language === oldLang) return;
    this.lang.set(language);
    const currentIdea = this.idea();
    if (currentIdea) {
        const matchingTemplate = this.templates.find(t => t.content[oldLang] === currentIdea);
        if (matchingTemplate) {
            this.idea.set(matchingTemplate.content[language]);
        }
    }
  }

  loadTemplate(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const templateId = selectElement.value;
    if (!templateId) {
      this.idea.set('');
      return;
    }
    const selectedTemplate = this.templates.find(t => t.id === templateId);
    if (selectedTemplate) {
      this.idea.set(selectedTemplate.content[this.lang()]);
    }
  }
  
  showInputView(): void {
    this.viewState.set('input');
    this.deselectTask();
  }

  generatePlan(): void {
    if (!this.idea().trim() || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);
    this.projectPlan.set(null);
    this.viewState.set('plan');
    this.deselectTask();

    this.geminiService.generatePlanFromIdea(this.idea(), this.lang())
      .pipe(
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (plan) => {
          this.projectPlan.set(plan);
        },
        error: (err) => {
          console.error(err);
          this.error.set(this.t().error);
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
    if (!taskToUpdate || !details) return;

    this.projectPlan.update(plan => {
      if (!plan) return null;
      const updatedTasks = plan.actionableTasks.map(task => {
        if (task.id === taskToUpdate.id) {
          return {
            ...task,
            ...details,
            dependencies: Array.from(this.tempDependencies())
          };
        }
        return task;
      });
      return { ...plan, actionableTasks: updatedTasks };
    });
    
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
    if (draggedTaskId === null) {
      this.onDragEnd();
      return;
    }

    this.projectPlan.update(plan => {
      if (!plan) return null;
      let tasks = [...plan.actionableTasks];
      const draggedTaskIndex = tasks.findIndex(t => t.id === draggedTaskId);
      if (draggedTaskIndex === -1) return plan;

      const [draggedTask] = tasks.splice(draggedTaskIndex, 1);
      draggedTask.module = targetModule;

      const dropTargetId = this.dragOverTaskId();
      if (dropTargetId !== null && dropTargetId !== draggedTaskId) {
        const dropTargetIndex = tasks.findIndex(t => t.id === dropTargetId);
        if (dropTargetIndex !== -1) {
          tasks.splice(dropTargetIndex, 0, draggedTask);
        } else {
          tasks.push(draggedTask); // Fallback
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
      return { ...plan, actionableTasks: tasks };
    });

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
    // Use a transparent image to hide the default drag ghost
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
    event.dataTransfer?.setDragImage(img, 0, 0);
  }

  onResize(event: DragEvent): void {
    const resizeState = this.resizingTask();
    if (!resizeState || event.clientX === 0) return; // event.clientX is 0 on the final drag event

    const deltaX = event.clientX - resizeState.initialX;
    const totalDays = this.totalProjectDays();
    if (totalDays === 0) return;
    
    const pixelsPerDay = resizeState.timelineWidth / totalDays;
    const deltaDays = Math.round(deltaX / pixelsPerDay);
    
    const newDuration = Math.max(1, resizeState.initialDuration + deltaDays); // Ensure duration is at least 1 day

    this.projectPlan.update(plan => {
        if (!plan) return null;
        const updatedTasks = plan.actionableTasks.map(t => 
            t.id === resizeState.task.id ? { ...t, durationDays: newDuration } : t
        );
        return { ...plan, actionableTasks: updatedTasks };
    });
  }

  onResizeEnd(): void {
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