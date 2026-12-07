import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

/** Estados que el formulario permite elegir. `apartado` lo asigna el servidor al apartar el artículo. */
export type EstadoEditable = 'disponible' | 'agotado';

/**
 * Formulario de artículos con las reglas del backend:
 * codigo obligatorio (máximo 30), nombre obligatorio (3 a 150), tipo obligatorio (3 a 80)
 * y estado disponible o agotado. El código único lo valida el servidor (422).
 */
export function crearFormArticulo(fb: FormBuilder) {
  return fb.nonNullable.group({
    codigo: ['', [Validators.required, textoRequerido, Validators.maxLength(30)]],
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    tipo: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(80)]],
    estado: fb.nonNullable.control<EstadoEditable>('disponible', Validators.required),
  });
}
