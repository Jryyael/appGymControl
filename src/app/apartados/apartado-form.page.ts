import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { forkJoin, map } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { ApartadoPayload, ApartadoUpdatePayload } from '../core/models/apartado';
import { Articulo } from '../core/models/articulo';
import { Socio } from '../core/models/socio';
import { ApartadoService } from '../core/services/apartado.service';
import { ArticuloService } from '../core/services/articulo.service';
import { SocioService } from '../core/services/socio.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormApartado } from './apartado-form';

/** Sirve para /apartados/nuevo (sin id) y /apartados/:id/editar (con id). */
@Component({
  selector: 'app-apartado-form',
  templateUrl: 'apartado-form.page.html',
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
    IonButton,
    IonSpinner,
  ],
})
export class ApartadoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly apartados = inject(ApartadoService);
  private readonly socios = inject(SocioService);
  private readonly articulos = inject(ArticuloService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones de los selectores. */
  readonly sociosOpciones = signal<Socio[]>([]);
  readonly articulosDisponibles = signal<Articulo[]>([]);

  readonly form = crearFormApartado(this.fb);

  private readonly articulosElegidos = toSignal(this.form.controls.articulos.valueChanges, { initialValue: [] as number[] });
  /** Texto corto para el selector de artículos: con muchos artículos la lista completa no cabe en la pantalla. */
  readonly textoArticulos = computed(() => {
    const n = this.articulosElegidos().length;
    if (n === 0) return undefined;
    return n === 1 ? '1 artículo seleccionado' : `${n} artículos seleccionados`;
  });

  ngOnInit() {
    const id = this.id();
    this.cargando.set(true);

    if (id === undefined) {
      // Alta: socios y solo los artículos disponibles.
      forkJoin({
        socios: todasLasPaginas((p) => this.socios.list(p)),
        articulos: todasLasPaginas((p) => this.articulos.list(p)).pipe(
          map((lista) => lista.filter((a) => a.estado === 'disponible')),
        ),
      }).subscribe({
        next: ({ socios, articulos }) => {
          this.sociosOpciones.set(socios);
          this.articulosDisponibles.set(articulos);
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
    // Edición: el servidor ignora `articulos`, así que ese control no participa.
    this.form.controls.articulos.disable();
    forkJoin({
      apartado: this.apartados.get(numero),
      socios: todasLasPaginas((p) => this.socios.list(p)),
    }).subscribe({
      next: ({ apartado, socios }) => {
        this.sociosOpciones.set(socios);
        this.form.patchValue({
          socio_id: apartado.socio_id,
          fecha_apartado: apartado.fecha_apartado,
          fecha_entrega_esperada: apartado.fecha_entrega_esperada,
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
    const { socio_id, fecha_apartado, fecha_entrega_esperada, articulos } = this.form.getRawValue();
    if (socio_id === null) {
      return;
    }
    const id = this.id();
    this.guardando.set(true);
    const peticion =
      id === undefined
        ? this.apartados.create({ socio_id, fecha_apartado, fecha_entrega_esperada, articulos } satisfies ApartadoPayload)
        : this.apartados.update(Number(id), { socio_id, fecha_apartado, fecha_entrega_esperada } satisfies ApartadoUpdatePayload);

    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Apartado registrado' : 'Apartado actualizado');
        await this.router.navigateByUrl('/apartados');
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
      // 422 sin fieldErrors (condición de carrera: un artículo se ocupó) y cualquier otro error:
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/apartados' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
