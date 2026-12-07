import { Injectable } from '@angular/core';
import { WritableApiService } from '../api/writable-api.service';
import { Socio, SocioPayload } from '../models/socio';

@Injectable({ providedIn: 'root' })
export class SocioService extends WritableApiService<Socio, SocioPayload> {
  protected readonly resource = 'socio';
}
