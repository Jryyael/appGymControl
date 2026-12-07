export type EstadoArticulo = 'disponible' | 'apartado' | 'agotado';

export interface Articulo {
  id: number;
  codigo: string;
  nombre: string;
  tipo: string;
  estado: EstadoArticulo;
  created_at: string;
  updated_at: string;
}

export interface ArticuloPayload {
  /** máximo 30 caracteres, único */
  codigo: string;
  /** 3-150 caracteres */
  nombre: string;
  /** 3-80 caracteres */
  tipo: string;
  /** 'apartado' lo asigna el servidor y no se puede enviar */
  estado?: Exclude<EstadoArticulo, 'apartado'>;
}
