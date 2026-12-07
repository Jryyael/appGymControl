import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { FichaPayload } from '../core/models/ficha';
import { Socio } from '../core/models/socio';
import { FichaService } from '../core/services/ficha.service';
import { SocioService } from '../core/services/socio.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormFicha } from './ficha-form';

/** Sirve para /fichas/nuevo (sin id) y /fichas/:id/editar (con id). */
@Component({
  selector: 'app-ficha-form',
  templateUrl: 'ficha-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class FichaFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly fichas = inject(FichaService);
  private readonly socios = inject(SocioService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Solo socios que aún no tienen ficha (en edición incluye al socio actual). */
  readonly sociosDisponibles = signal<Socio[]>([]);

  readonly form = crearFormFicha(this.fb);

  ngOnInit() {
    const id = this.id();
    this.cargando.set(true);

    if (id === undefined) {
      forkJoin({
        socios: todasLasPaginas((p) => this.socios.list(p)),
        fichas: todasLasPaginas((p) => this.fichas.list(p)),
      }).subscribe({
        next: ({ socios, fichas }) => {
          const conFicha = new Set(fichas.map((f) => f.socio_id));
          this.sociosDisponibles.set(socios.filter((s) => !conFicha.has(s.id)));
          this.cargando.set(false);
        },
        error: (e: ApiError) => this.alFallar(e),
      });
      return;
    }

    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }

    forkJoin({
      ficha: this.fichas.get(numero),
      socios: todasLasPaginas((p) => this.socios.list(p)),
      fichas: todasLasPaginas((p) => this.fichas.list(p)),
    }).subscribe({
      next: ({ ficha, socios, fichas }) => {
        const conFicha = new Set(fichas.filter((f) => f.id !== ficha.id).map((f) => f.socio_id));
        this.sociosDisponibles.set(socios.filter((s) => !conFicha.has(s.id)));
        this.form.setValue({
          socio_id: ficha.socio_id,
          peso: ficha.peso,
          estatura: ficha.estatura,
          observaciones: ficha.observaciones ?? '',
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { socio_id, peso, estatura, observaciones } = this.form.getRawValue();
    if (socio_id === null) {
      return;
    }
    const obsLimpia = observaciones.trim();
    const payload: FichaPayload = {
      socio_id,
      peso: peso.trim(),
      estatura: estatura.trim(),
      observaciones: obsLimpia === '' ? null : obsLimpia,
    };
    const id = this.id();
    const peticion = id === undefined ? this.fichas.create(payload) : this.fichas.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Ficha creada' : 'Ficha actualizada');
        await this.router.navigateByUrl('/fichas');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/fichas' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
