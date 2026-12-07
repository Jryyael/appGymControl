import { Routes } from '@angular/router';

export const SOCIOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./socio-list.page').then((m) => m.SocioListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./socio-form.page').then((m) => m.SocioFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./socio-form.page').then((m) => m.SocioFormPage),
  },
];
