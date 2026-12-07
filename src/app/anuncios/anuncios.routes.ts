import { Routes } from '@angular/router';

export const ANUNCIOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./anuncio-list.page').then((m) => m.AnuncioListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./anuncio-form.page').then((m) => m.AnuncioFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./anuncio-form.page').then((m) => m.AnuncioFormPage),
  },
];
