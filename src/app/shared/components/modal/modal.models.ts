export interface InfoModalFila {
  etiqueta: string;
  valor: string;
}

export interface InfoModalConfig {
  titulo: string;
  /** Texto del aviso, se muestra antes de las filas. */
  mensaje?: string;
  filas?: InfoModalFila[];
  /**
   * Aviso que el usuario debe leer y cerrar a propósito (role="alertdialog").
   * El foco queda en el diálogo y no en "Aceptar": así el Enter de un lector de
   * código de barras o una tecla pulsada por inercia no lo cierra sin verlo.
   */
  alerta?: boolean;
}
