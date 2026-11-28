import { formatNumber } from '@angular/common';

/** Variación por debajo de este % se muestra como "=". */
const UMBRAL_IGUAL = 0.5;

export type TendenciaComparacion = 'sube' | 'baja' | 'igual' | 'sin-base';

export interface Comparacion {
  tendencia: TendenciaComparacion;
  /** Variación en %, null si el periodo anterior es 0. */
  porcentaje: number | null;
}

/** Compara el valor actual con el del periodo anterior. null si ambos son 0 (nada que comparar). */
export function comparar(actual: number, anterior: number): Comparacion | null {
  if (anterior === 0) {
    return actual > 0 ? { tendencia: 'sin-base', porcentaje: null } : null;
  }
  const porcentaje = ((actual - anterior) / Math.abs(anterior)) * 100;
  if (Math.abs(porcentaje) < UMBRAL_IGUAL) return { tendencia: 'igual', porcentaje: 0 };
  return { tendencia: porcentaje > 0 ? 'sube' : 'baja', porcentaje };
}

const NOMBRES_METODO: Record<string, string> = {
  EFECTIVO: 'Efectivo',
  TRANSFERENCIA: 'Transferencia',
};

export function nombreMetodoPago(metodo: string | null): string {
  if (!metodo) return 'Sin método';
  return NOMBRES_METODO[metodo] ?? metodo.charAt(0) + metodo.slice(1).toLowerCase();
}

/** 10 -> "10am", 15 -> "3pm", 0 -> "12am". */
export function hora12(hora: number): string {
  const h = hora % 12 === 0 ? 12 : hora % 12;
  return `${h}${hora < 12 ? 'am' : 'pm'}`;
}

/** Etiqueta corta del eje: "10a", "3p". */
export function hora12Corta(hora: number): string {
  return hora12(hora).slice(0, -1);
}

export function rangoHora(hora: number): string {
  return `${hora12(hora)} – ${hora12((hora + 1) % 24)}`;
}

/** "45 min", "3 h 20 min", "2 h". */
export function duracion(minutos: number): string {
  const m = Math.max(0, Math.floor(minutos));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const resto = m % 60;
  return resto ? `${h} h ${resto} min` : `${h} h`;
}

/** Interpreta "yyyy-MM-dd" en hora local (new Date("yyyy-MM-dd") lo tomaría en UTC). */
export function fechaLocal(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function mismoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Montos sin decimales con el mismo formato que DecimalPipe en el resto de la app. */
export function pesos(valor: number, locale: string): string {
  return formatNumber(valor, locale, '1.0-0');
}
