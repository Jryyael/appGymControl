import { Routes } from '@angular/router';

export const APARTADOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./apartado-list.page').then((m) => m.ApartadoListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./apartado-form.page').then((m) => m.ApartadoFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./apartado-form.page').then((m) => m.ApartadoFormPage),
  },
  {
    path: ':id/entrega',
    loadComponent: () => import('./apartado-entrega.page').then((m) => m.ApartadoEntregaPage),
  },
];
