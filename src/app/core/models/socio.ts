import type { Apartado } from './apartado';
import type { Ficha } from './ficha';

export interface Socio {
  id: number;
  clave: string;
  nombre: string;
  telefono: string;
  /** Solo viene en el detalle (GET /socio/{id}) y al crear. */
  ficha?: Ficha | null;
  apartados?: Apartado[];
  created_at: string;
  updated_at: string;
}

/** Socio tal como aparece anidado en una ficha o apartado. */
export type SocioResumen = Omit<Socio, 'ficha' | 'apartados'>;

export interface SocioPayload {
  /** máximo 20 caracteres, única */
  clave: string;
  /** 3-150 caracteres */
  nombre: string;
  /** 3-150 caracteres */
  telefono: string;
}
