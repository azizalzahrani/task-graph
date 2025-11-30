export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface Task {
  id: number;
  title: string;
  description: string;
  durationDays: number;
  dependencies: number[];
  module: string;
  status: TaskStatus;
}

export interface ProjectPlan {
  projectName: string;
  summary: string;
  suggestedModules: string[];
  actionableTasks: Task[];
  suggestedNextSteps: string[];
}

export interface Project {
  id: string;
  name: string;
  plan: ProjectPlan;
}
