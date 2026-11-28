import { Signal, signal } from '@angular/core';

/** Estado propio de un widget: si uno falla, los demás siguen funcionando. */
export interface EstadoWidget<T> {
  readonly datos: Signal<T | null>;
  readonly cargando: Signal<boolean>;
  readonly error: Signal<string | null>;
}

/**
 * Lanza la carga de un widget y expone sus tres estados. Si el usuario no tiene el
 * permiso del widget no se llama: el widget ni se consulta ni se muestra.
 */
export function cargarWidget<T>(
  permitido: boolean,
  carga: () => Promise<T>,
  mensajeError: string,
): EstadoWidget<T> {
  const datos = signal<T | null>(null);
  const cargando = signal(permitido);
  const error = signal<string | null>(null);
  if (permitido) {
    carga()
      .then(v => datos.set(v))
      .catch(() => error.set(mensajeError))
      .finally(() => cargando.set(false));
  }
  return { datos: datos.asReadonly(), cargando: cargando.asReadonly(), error: error.asReadonly() };
}
