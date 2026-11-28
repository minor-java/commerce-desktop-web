import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/**
 * Celda de tabla con los códigos de barras de un producto: muestra uno, un "+N" con
 * cuántos más tiene y el botón "Ver" (abre el diálogo para ver e imprimir cualquiera).
 * Se usa en Productos e Inventario (Stock).
 */
@Component({
  selector: 'app-codigos-barras-celda',
  templateUrl: './codigos-barras-celda.component.html',
  styleUrl: './codigos-barras-celda.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodigosBarrasCeldaComponent {
  /** Códigos del producto, el que se muestra primero. */
  readonly codigos = input.required<readonly string[]>();
  /** Nombre del producto, para el texto accesible del botón. */
  readonly nombre = input.required<string>();
  readonly ver = output<void>();

  readonly restantes = computed(() => Math.max(0, this.codigos().length - 1));
}
