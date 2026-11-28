/** Años hacia adelante que se aceptan en una fecha de vencimiento. */
const ANIOS_MAXIMOS = 30;

/** yyyy-MM-dd en hora local. */
export function fechaIsoLocal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Fecha más lejana aceptada (hoy + 30 años), para el atributo max del input. */
export function fechaVencimientoMaxima(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + ANIOS_MAXIMOS);
  return fechaIsoLocal(d);
}

/**
 * El input type="date" deja escribir años de 5 o 6 dígitos (p. ej. 82028) y el
 * backend no puede leerlos. Devuelve el mensaje de error o null si la fecha sirve.
 */
export function validarFechaVencimiento(fecha: string, permitirPasada = false): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(new Date(fecha + 'T00:00:00').getTime())) {
    return 'La fecha no es válida: revise que el año tenga 4 dígitos.';
  }
  if (fecha > fechaVencimientoMaxima()) {
    return `La fecha es demasiado lejana (máximo ${ANIOS_MAXIMOS} años): revise el año.`;
  }
  if (!permitirPasada && fecha < fechaIsoLocal(new Date())) {
    return 'La fecha de vencimiento ya pasó.';
  }
  return null;
}
