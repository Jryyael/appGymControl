import { FormBuilder, Validators } from '@angular/forms';
import { fechaIso, fechaNoAnterior, hoyIso } from '../core/forms/validators';

/**
 * Formulario de apartados con las reglas del backend:
 * socio obligatorio, fechas YYYY-MM-DD obligatorias (la entrega no puede ser anterior al apartado)
 * y, solo al crear, al menos un artículo. En edición el control `articulos` se deshabilita.
 */
export function crearFormApartado(fb: FormBuilder) {
  const form = fb.nonNullable.group({
    socio_id: fb.control<number | null>(null, Validators.required),
    fecha_apartado: [hoyIso(), [Validators.required, fechaIso]],
    fecha_entrega_esperada: [hoyIso(7), [Validators.required, fechaIso, fechaNoAnterior('fecha_apartado')]],
    articulos: fb.nonNullable.control<number[]>([], Validators.required),
  });
  // Al cambiar la fecha de apartado hay que volver a comprobar que la entrega no sea anterior.
  form.controls.fecha_apartado.valueChanges.subscribe(() => form.controls.fecha_entrega_esperada.updateValueAndValidity());
  return form;
}

/** Formulario de entrega: artículos elegidos (vacío = entregar todos) y observaciones opcionales (máximo 255). */
export function crearFormEntrega(fb: FormBuilder) {
  return fb.nonNullable.group({
    articulos: fb.nonNullable.control<number[]>([]),
    observaciones: ['', Validators.maxLength(255)],
  });
}
