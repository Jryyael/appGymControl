import type { SocioResumen } from './socio';

export interface Ficha {
  id: number;
  socio_id: number;
  socio?: SocioResumen;
  peso: string;
  estatura: string;
  observaciones: string | null;
  created_at: string;
  updated_at: string;
}

export interface FichaPayload {
  socio_id: number;
  /** máximo 20 caracteres */
  peso: string;
  /** máximo 20 caracteres */
  estatura: string;
  /** máximo 150 caracteres */
  observaciones?: string | null;
}
