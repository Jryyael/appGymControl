import { Routes } from '@angular/router';

export const FICHAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./ficha-list.page').then((m) => m.FichaListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./ficha-form.page').then((m) => m.FichaFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./ficha-form.page').then((m) => m.FichaFormPage),
  },
];
