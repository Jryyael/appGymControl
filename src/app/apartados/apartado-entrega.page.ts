import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Apartado, EntregaPayload } from '../core/models/apartado';
import { DetalleApartado } from '../core/models/detalle-apartado';
import { ApartadoService } from '../core/services/apartado.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormEntrega } from './apartado-form';

/** Pantalla /apartados/:id/entrega: marca la entrega de uno, varios o todos los artículos pendientes. */
@Component({
  selector: 'app-apartado-entrega',
  templateUrl: 'apartado-entrega.page.html',
  // Una fecha no debe partirse en dos líneas.
  styles: '.fecha { white-space: nowrap; }',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonCheckbox,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class ApartadoEntregaPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly apartados = inject(ApartadoService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly apartado = signal<Apartado | null>(null);

  readonly form = crearFormEntrega(this.fb);
  /** Ids de artículos marcados; es el mismo valor del control `articulos`. */
  readonly seleccionados = signal<number[]>([]);

  /** Detalles con fecha de entrega real nula. */
  readonly pendientes = computed<DetalleApartado[]>(() =>
    (this.apartado()?.detalles ?? []).filter((d) => d.fecha_entrega_real === null),
  );
  /** Detalles ya entregados: salen del mismo apartado, sin otra llamada al servidor. */
  readonly entregados = computed<DetalleApartado[]>(() =>
    (this.apartado()?.detalles ?? []).filter((d) => d.fecha_entrega_real !== null),
  );
  readonly todosMarcados = computed(
    () => this.pendientes().length > 0 && this.seleccionados().length === this.pendientes().length,
  );
  readonly textoBoton = computed(() => {
    const n = this.seleccionados().length;
    if (n === 0) return 'Entregar todos los pendientes';
    return n === 1 ? 'Entregar 1 artículo' : `Entregar ${n} artículos`;
  });

  ngOnInit() {
    const numero = Number(this.id());
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.apartados.get(numero).subscribe({
      next: (apartado) => {
        this.apartado.set(apartado);
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  textoRetraso(dias: number): string {
    if (dias <= 0) return 'Sin retraso';
    return dias === 1 ? '1 día de retraso' : `${dias} días de retraso`;
  }

  estaMarcado(articuloId: number): boolean {
    return this.seleccionados().includes(articuloId);
  }

  alternar(articuloId: number, marcado: boolean) {
    const actuales = this.seleccionados().filter((id) => id !== articuloId);
    this.fijarSeleccion(marcado ? [...actuales, articuloId] : actuales);
  }

  alternarTodos() {
    this.fijarSeleccion(this.todosMarcados() ? [] : this.pendientes().map((d) => d.articulo_id));
  }

  /** Sin artículos marcados el cuerpo no lleva `articulos`: el servidor entrega todos los pendientes. */
  cuerpo(): EntregaPayload | undefined {
    const cuerpo: EntregaPayload = {};
    const articulos = this.seleccionados();
    const observaciones = this.form.controls.observaciones.value.trim();
    if (articulos.length > 0) {
      cuerpo.articulos = articulos;
    }
    if (observaciones !== '') {
      cuerpo.observaciones = observaciones;
    }
    return Object.keys(cuerpo).length > 0 ? cuerpo : undefined;
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.apartados.entregar(Number(this.id()), this.cuerpo()).subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito('Entrega registrada');
        await this.router.navigateByUrl('/apartados');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private fijarSeleccion(ids: number[]) {
    this.seleccionados.set(ids);
    this.form.controls.articulos.setValue(ids); // también limpia un error del servidor en `articulos`
    this.form.controls.articulos.markAsDirty();
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      // Las claves articulos.N se muestran en el campo de artículos con el mensaje del servidor.
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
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
