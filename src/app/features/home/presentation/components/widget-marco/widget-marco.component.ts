import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let siguienteId = 0;

/**
 * Marco común de los widgets del dashboard: título, acciones del encabezado y los
 * estados cargando (esqueleto), error y vacío. El contenido solo se proyecta cuando
 * hay datos.
 */
@Component({
  selector: 'app-widget-marco',
  templateUrl: './widget-marco.component.html',
  styleUrl: './widget-marco.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WidgetMarcoComponent {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
  readonly vacio = input(false);
  readonly mensajeVacio = input('Sin datos');
  readonly filasEsqueleto = input(3);

  protected readonly tituloId = `widget-titulo-${++siguienteId}`;
  protected readonly esqueleto = computed(() => Array.from({ length: this.filasEsqueleto() }, (_, i) => i));
}
