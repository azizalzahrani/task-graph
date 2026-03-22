import { Injectable, signal, WritableSignal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Project, ProjectPlan } from '../models/project-plan.model';
import { GeminiService } from './gemini.service';
import { FirebaseService } from './firebase.service';
import { finalize, catchError } from 'rxjs';
import { of } from 'rxjs';

const STORAGE_KEY = 'taskgraph_projects';
const LEGACY_STORAGE_KEY = 'azion_taskgraph_projects';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private geminiService = inject(GeminiService);
  private firebaseService = inject(FirebaseService);
  private router = inject(Router);

  projects: WritableSignal<Project[]> = signal([]);
  isLoading: WritableSignal<boolean> = signal(false);
  error: WritableSignal<string | null> = signal(null);

  constructor() {
    this.loadProjects();
  }

  loadProjects(): void {
    this.isLoading.set(true);
    
    // Try to load from Firebase first
    this.firebaseService.getAllProjects()
      .pipe(
        catchError(err => {
          console.error('Failed to load projects from Firebase, falling back to localStorage', err);
          // Fallback to localStorage if Firebase fails
          try {
            const storedProjects =
              localStorage.getItem(STORAGE_KEY) ??
              localStorage.getItem(LEGACY_STORAGE_KEY);
            if (storedProjects) {
              return of(JSON.parse(storedProjects) as Project[]);
            }
          } catch (e) {
            console.error('Failed to load projects from localStorage', e);
          }
          return of([]);
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          // Cache in localStorage for offline access
          this.cacheToLocalStorage();
        }
      });
  }

  private cacheToLocalStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects()));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to cache projects to localStorage', e);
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
          
          // Save to Firebase
          this.firebaseService.createProject(newProject)
            .pipe(
              catchError(err => {
                console.error('Failed to save project to Firebase', err);
                this.error.set(errorTranslation);
                return of(void 0);
              })
            )
            .subscribe({
              next: () => {
                // Update local state
                this.projects.update(projects => [...projects, newProject]);
                this.cacheToLocalStorage();
                this.router.navigate(['/projects', newProject.id]);
              }
            });
        },
        error: (err) => {
          console.error(err);
          this.error.set(errorTranslation);
        }
      });
  }

  updateProject(updatedProject: Project): void {
    // Update Firebase
    this.firebaseService.updateProject(updatedProject)
      .pipe(
        catchError(err => {
          console.error('Failed to update project in Firebase', err);
          return of(void 0);
        })
      )
      .subscribe({
        next: () => {
          // Update local state
          this.projects.update(projects =>
            projects.map(p => p.id === updatedProject.id ? updatedProject : p)
          );
          this.cacheToLocalStorage();
        }
      });
  }

  deleteProject(id: string): void {
    // Delete from Firebase
    this.firebaseService.deleteProject(id)
      .pipe(
        catchError(err => {
          console.error('Failed to delete project from Firebase', err);
          return of(void 0);
        })
      )
      .subscribe({
        next: () => {
          // Update local state
          this.projects.update(projects => projects.filter(p => p.id !== id));
          this.cacheToLocalStorage();
        }
      });
  }
}
