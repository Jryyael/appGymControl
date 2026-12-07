import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Ficha, FichaPayload } from '../models/ficha';

@Injectable({ providedIn: 'root' })
export class FichaService extends WritableApiService<Ficha, FichaPayload> {
  protected readonly resource = 'ficha';
}
