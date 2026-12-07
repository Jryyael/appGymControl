import { Routes } from '@angular/router';

export const ARTICULOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./articulo-list.page').then((m) => m.ArticuloListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./articulo-form.page').then((m) => m.ArticuloFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./articulo-form.page').then((m) => m.ArticuloFormPage),
  },
];
