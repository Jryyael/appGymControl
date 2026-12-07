import type { Articulo } from './articulo';

export interface DetalleApartado {
  id: number;
  apartado_id: number;
  articulo_id: number;
  articulo?: Articulo;
  /** YYYY-MM-DD; null mientras el artículo no se entrega */
  fecha_entrega_real: string | null;
  observaciones: string | null;
  dias_retraso: number;
}
