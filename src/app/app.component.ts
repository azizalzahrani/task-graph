import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ProjectService } from '../services/project.service';
import { LanguageService, Language } from '../services/language.service';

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
  languageService = inject(LanguageService);

  lang = this.languageService.lang;
  t = this.languageService.t;
  projects = this.projectService.projects;

  isLinkActive(path: string): boolean {
    return this.router.url.includes(path);
  }

  setLanguage(language: Language): void {
    this.languageService.setLanguage(language);
  }
}
