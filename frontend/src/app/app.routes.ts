import { Routes } from '@angular/router';
import {RegisterComponent} from './pages/register/register.component';
import {LoginComponent} from './pages/login/login.component';
import {AppComponent} from './app.component';
import { StudentListComponent } from './pages/student-list/student-list.component';
import { StudentFormComponent } from './pages/student-form/student-form.component';
import { StudentDetailsComponent } from './pages/student-details/student-details.component';



export const routes: Routes = [
  {
    path: '',
    component: AppComponent,
  },

  {
    path: 'register',
    component: RegisterComponent
  },

   {
    path: 'login',
    component: LoginComponent
  },

  {
    path: 'students',
    component: StudentListComponent
  },

  {
    path: 'students/new',
    component: StudentFormComponent
  },

  {
    path: 'students/:id/edit',
    component: StudentFormComponent
  },

  // Best Practice: Specific routes go first, and catch-all patterns go last
    {
    path: 'students/:id',
    component: StudentDetailsComponent
  }

];
