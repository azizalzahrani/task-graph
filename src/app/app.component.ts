import { ChangeDetectionStrategy, Component, inject, signal, WritableSignal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { translations } from '../i18n';
import { ProjectService } from '../services/project.service';
import { Project } from '../models/project-plan.model';

type Language = 'en' | 'ar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  projectService = inject(ProjectService);
  router = inject(Router);

  lang: WritableSignal<Language> = signal('ar');
  t = computed(() => translations[this.lang()]);
  projects = this.projectService.projects;

  constructor() {
    effect(() => {
      const currentLang = this.lang();
      const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLang;
      document.documentElement.dir = dir;
      // Note: body dir is now managed in the ProjectWorkspaceComponent to handle timeline drag direction correctly.
    });
  }

  isLinkActive(path: string): boolean {
    return this.router.url.includes(path);
  }

  setLanguage(language: Language): void {
    this.lang.set(language);
  }
}
