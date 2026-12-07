import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, returnDownBack, trash } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { Apartado } from '../core/models/apartado';
import { ApartadoService } from '../core/services/apartado.service';

@Component({
  selector: 'app-apartado-list',
  templateUrl: 'apartado-list.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonMenuButton,
    IonItem,
    IonLabel,
    IonFab,
    IonFabButton,
    IonSpinner,
    IonFooter,
  ],
})
export class ApartadoListPage {
  private readonly apartados = inject(ApartadoService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);
  private readonly router = inject(Router);

  readonly items = signal<Apartado[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  private pagina = 1;

  constructor() {
    addIcons({ add, trash, returnDownBack });
  }

  // Ionic conserva esta pantalla al navegar; recargamos cada vez que se vuelve a mostrar.
  ionViewWillEnter() {
    this.cargar(this.pagina);
  }

  /** Artículos del apartado que aún no se entregan. */
  pendientes(apartado: Apartado): number {
    return (apartado.detalles ?? []).filter((d) => d.fecha_entrega_real === null).length;
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.apartados.list(pagina).subscribe({
      next: (page) => {
        this.pagina = page.pagination.current_page;
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  anterior() {
    this.cargar(this.pagina - 1);
  }

  siguiente() {
    this.cargar(this.pagina + 1);
  }

  irAEntrega(apartado: Apartado, evento: Event) {
    // El botón está dentro de un ion-item con routerLink: evitamos que también navegue a editar.
    evento.preventDefault();
    evento.stopPropagation();
    this.router.navigate(['/apartados', apartado.id, 'entrega']);
  }

  async confirmarBorrado(apartado: Apartado, evento: Event) {
    evento.preventDefault();
    evento.stopPropagation();
    const socio = apartado.socio?.nombre ?? 'este socio';
    const alerta = await this.alertas.create({
      header: 'Eliminar apartado',
      message: `¿Eliminar el apartado de ${socio} (${apartado.fecha_apartado})? Los artículos pendientes quedarán disponibles.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', handler: () => this.borrar(apartado) },
      ],
    });
    await alerta.present();
  }

  borrar(apartado: Apartado) {
    this.apartados.remove(apartado.id).subscribe({
      next: () => {
        this.mostrarToast('Apartado eliminado', 'success');
        const sigueHabiendo = this.items().length > 1 || this.pagina === 1;
        this.cargar(sigueHabiendo ? this.pagina : this.pagina - 1);
      },
      error: (e: ApiError) => {
        this.mostrarToast(e.status === 404 ? 'El apartado ya no existe' : e.message, 'danger');
        this.cargar(this.pagina);
      },
    });
  }

  private async mostrarToast(message: string, color: 'success' | 'danger') {
    const position = color === 'danger' ? 'top' : 'bottom';
    const toast = await this.toasts.create({ message, color, duration: 4000, position });
    await toast.present();
  }
}
