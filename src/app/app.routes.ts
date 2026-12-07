import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'anuncios',
    loadChildren: () => import('./anuncios/anuncios.routes').then((m) => m.ANUNCIOS_ROUTES),
  },
  {
    path: 'socios',
    loadChildren: () => import('./socios/socios.routes').then((m) => m.SOCIOS_ROUTES),
  },
  {
    path: 'fichas',
    loadChildren: () => import('./fichas/fichas.routes').then((m) => m.FICHAS_ROUTES),
  },
  {
    path: 'articulos',
    loadChildren: () => import('./articulos/articulos.routes').then((m) => m.ARTICULOS_ROUTES),
  },
  {
    path: 'apartados',
    loadChildren: () => import('./apartados/apartados.routes').then((m) => m.APARTADOS_ROUTES),
  },
  {
    path: 'no-encontrado',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
