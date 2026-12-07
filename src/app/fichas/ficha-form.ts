import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

/**
 * Formulario de fichas con las reglas del backend:
 * socio_id obligatorio (único 1:1), peso y estatura obligatorios (máximo 20), observaciones máximo 150.
 */
export function crearFormFicha(fb: FormBuilder) {
  return fb.nonNullable.group({
    socio_id: fb.control<number | null>(null, Validators.required),
    peso: ['', [Validators.required, textoRequerido, Validators.maxLength(20)]],
    estatura: ['', [Validators.required, textoRequerido, Validators.maxLength(20)]],
    observaciones: ['', [Validators.maxLength(150)]],
  });
}
