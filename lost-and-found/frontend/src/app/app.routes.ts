import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Browse } from './pages/browse/browse';
import { ReportLost } from './pages/report-lost/report-lost';
import { ReportFound } from './pages/report-found/report-found';
import { Admin } from './pages/admin/admin';
import { Messages } from './pages/messages/messages';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'browse', component: Browse },
  { path: 'report-lost', component: ReportLost },
  { path: 'report-found', component: ReportFound },
  { path: 'admin', component: Admin },
  { path: 'messages', component: Messages },
  { path: '**', redirectTo: '' }
];