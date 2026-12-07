import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Anuncio, AnuncioPayload } from '../models/anuncio';

@Injectable({ providedIn: 'root' })
export class AnuncioService extends WritableApiService<Anuncio, AnuncioPayload> {
  protected readonly resource = 'anuncio';
}
