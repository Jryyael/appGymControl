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
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { ArticuloPayload } from '../core/models/articulo';
import { ArticuloService } from '../core/services/articulo.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormArticulo } from './articulo-form';

/** Sirve para /articulos/nuevo (sin id) y /articulos/:id/editar (con id). */
@Component({
  selector: 'app-articulo-form',
  templateUrl: 'articulo-form.page.html',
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
export class ArticuloFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly articulos = inject(ArticuloService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  /** El servidor rechaza (409) cualquier cambio a un artículo apartado; no se puede elegir su estado. */
  readonly apartado = signal(false);

  readonly form = crearFormArticulo(this.fb);

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.articulos.get(numero).subscribe({
      next: (articulo) => {
        this.apartado.set(articulo.estado === 'apartado');
        this.form.setValue({
          codigo: articulo.codigo,
          nombre: articulo.nombre,
          tipo: articulo.tipo,
          estado: articulo.estado === 'agotado' ? 'agotado' : 'disponible',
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
    const { codigo, nombre, tipo, estado } = this.form.getRawValue();
    const payload: ArticuloPayload = { codigo: codigo.trim(), nombre: nombre.trim(), tipo: tipo.trim() };
    // Si el artículo está apartado no se envía el estado: lo controla el servidor.
    if (!this.apartado()) {
      payload.estado = estado;
    }
    const id = this.id();
    const peticion = id === undefined ? this.articulos.create(payload) : this.articulos.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Artículo creado' : 'Artículo actualizado');
        await this.router.navigateByUrl('/articulos');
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
      // 409 (artículo apartado), 422 sin fieldErrors y cualquier otro error: mensaje del servidor tal cual.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/articulos' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
