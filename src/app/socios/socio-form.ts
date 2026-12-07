import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

/**
 * Formulario de socios con las reglas del backend:
 * clave obligatoria (máximo 20), nombre y teléfono obligatorios (3 a 150 caracteres).
 */
export function crearFormSocio(fb: FormBuilder) {
  return fb.nonNullable.group({
    clave: ['', [Validators.required, textoRequerido, Validators.maxLength(20)]],
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    telefono: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
  });
}
