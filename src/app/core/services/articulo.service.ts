import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Articulo, ArticuloPayload } from '../models/articulo';

@Injectable({ providedIn: 'root' })
export class ArticuloService extends WritableApiService<Articulo, ArticuloPayload> {
  protected readonly resource = 'articulo';
}
