import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ValorInventario } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Valor del inventario a costo y a precio de venta (resumen de Inventario › Stock). */
@Component({
  selector: 'app-valor-inventario',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './valor-inventario.component.html',
  styleUrl: './valor-inventario.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValorInventarioComponent {
  readonly datos = input<ValorInventario | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  /** % de la ganancia potencial sobre el valor de venta. */
  protected readonly margenPct = computed(() => {
    const d = this.datos();
    return d && d.valorVentaTotal > 0 ? (d.margenBrutoTotal / d.valorVentaTotal) * 100 : null;
  });
}
