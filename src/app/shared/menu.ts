export interface OpcionMenu {
  titulo: string;
  descripcion: string;
  url: string;
  icono: string;
}

/** Secciones de la aplicación: las usan el menú lateral y la pantalla de inicio. */
export const OPCIONES_MENU: OpcionMenu[] = [
  { titulo: 'Inicio', descripcion: 'Resumen de la aplicación', url: '/home', icono: 'home-outline' },
  { titulo: 'Anuncios', descripcion: 'Comunicados del gimnasio', url: '/anuncios', icono: 'megaphone-outline' },
  { titulo: 'Socios', descripcion: 'Alta y consulta de socios', url: '/socios', icono: 'people-outline' },
  { titulo: 'Fichas', descripcion: 'Peso, estatura y observaciones', url: '/fichas', icono: 'clipboard-outline' },
  { titulo: 'Artículos', descripcion: 'Suplementos y accesorios', url: '/articulos', icono: 'barbell-outline' },
  { titulo: 'Apartados', descripcion: 'Reservas y entregas', url: '/apartados', icono: 'swap-horizontal-outline' },
];
