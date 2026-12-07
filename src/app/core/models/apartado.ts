import type { DetalleApartado } from './detalle-apartado';
import type { SocioResumen } from './socio';

export interface Apartado {
  id: number;
  socio_id: number;
  socio?: SocioResumen;
  /** YYYY-MM-DD */
  fecha_apartado: string;
  /** YYYY-MM-DD */
  fecha_entrega_esperada: string;
  detalles?: DetalleApartado[];
  created_at: string;
  updated_at: string;
}

export interface ApartadoPayload {
  socio_id: number;
  /** YYYY-MM-DD */
  fecha_apartado: string;
  /** YYYY-MM-DD, igual o posterior a fecha_apartado */
  fecha_entrega_esperada: string;
  /** ids de artículos disponibles; al menos uno */
  articulos: number[];
}

export interface EntregaPayload {
  /** ids de artículos pendientes del apartado; al menos uno si se envía. Sin él se entregan todos. */
  articulos?: number[];
  /** máximo 255 caracteres */
  observaciones?: string | null;
}

/** Edición: las dos fechas van siempre juntas; `articulos` no se envía. */
export interface ApartadoUpdatePayload {
  socio_id?: number;
  /** YYYY-MM-DD */
  fecha_apartado: string;
  /** YYYY-MM-DD, igual o posterior a fecha_apartado */
  fecha_entrega_esperada: string;
}
