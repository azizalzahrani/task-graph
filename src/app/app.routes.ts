import { Routes } from '@angular/router';
import { NewProjectComponent } from './new-project/new-project.component';
import { ProjectWorkspaceComponent } from './project-workspace/project-workspace.component';

export const routes: Routes = [
  { path: '', redirectTo: 'new-project', pathMatch: 'full' },
  { path: 'new-project', component: NewProjectComponent },
  { path: 'projects/:id', component: ProjectWorkspaceComponent },
];
