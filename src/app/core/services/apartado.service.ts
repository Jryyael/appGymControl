import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { Apartado, ApartadoPayload, ApartadoUpdatePayload, EntregaPayload } from '../models/apartado';

@Injectable({ providedIn: 'root' })
export class ApartadoService extends WritableApiService<Apartado, ApartadoPayload, ApartadoUpdatePayload> {
  protected readonly resource = 'apartado';

  /** Sin payload entrega todos los artículos pendientes del apartado. */
  entregar(id: number, payload?: EntregaPayload): Observable<Apartado> {
    return this.http
      .post<ApiResponse<Apartado>>(`${this.url}/${id}/entrega`, payload ?? {})
      .pipe(map((r) => r.data));
  }
}
