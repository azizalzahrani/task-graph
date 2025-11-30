import { Injectable, signal, WritableSignal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Project, ProjectPlan } from '../models/project-plan.model';
import { GeminiService } from './gemini.service';
import { finalize } from 'rxjs';

const STORAGE_KEY = 'azion_taskgraph_projects';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private geminiService = inject(GeminiService);
  private router = inject(Router);

  projects: WritableSignal<Project[]> = signal([]);
  isLoading: WritableSignal<boolean> = signal(false);
  error: WritableSignal<string | null> = signal(null);

  constructor() {
    this.loadProjects();
  }

  loadProjects(): void {
    try {
      const storedProjects = localStorage.getItem(STORAGE_KEY);
      if (storedProjects) {
        this.projects.set(JSON.parse(storedProjects));
      }
    } catch (e) {
      console.error('Failed to load projects from localStorage', e);
    }
  }

  private saveProjects(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects()));
    } catch (e) {
      console.error('Failed to save projects to localStorage', e);
    }
  }

  getProject(id: string): Project | undefined {
    return this.projects().find(p => p.id === id);
  }

  createProject(idea: string, lang: 'en' | 'ar', errorTranslation: string): void {
    if (!idea.trim() || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    this.geminiService.generatePlanFromIdea(idea, lang)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (plan) => {
          const newProject: Project = {
            id: Date.now().toString(),
            name: plan.projectName,
            plan: plan
          };
          this.projects.update(projects => [...projects, newProject]);
          this.saveProjects();
          this.router.navigate(['/projects', newProject.id]);
        },
        error: (err) => {
          console.error(err);
          this.error.set(errorTranslation);
        }
      });
  }

  updateProject(updatedProject: Project): void {
    this.projects.update(projects =>
      projects.map(p => p.id === updatedProject.id ? updatedProject : p)
    );
    this.saveProjects();
  }
}
