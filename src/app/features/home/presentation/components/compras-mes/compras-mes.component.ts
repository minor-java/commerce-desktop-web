import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ComprasMes } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';
import { comparar } from '../../utils/formato-dashboard';

/** Compras netas del mes y su proporción frente a lo vendido. */
@Component({
  selector: 'app-compras-mes',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './compras-mes.component.html',
  styleUrl: './compras-mes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComprasMesComponent {
  readonly datos = input<ComprasMes | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly comparacion = computed(() => {
    const d = this.datos();
    return d ? comparar(d.netoMes, d.netoMesAnterior) : null;
  });

  /** Pesos comprados por cada $100 vendidos; null si no hubo ventas. */
  protected readonly porCien = computed(() => {
    const d = this.datos();
    return d && d.vendidoMes > 0 ? (d.netoMes / d.vendidoMes) * 100 : null;
  });

  protected readonly vacio = computed(() => {
    const d = this.datos();
    return !!d && d.cantidad === 0 && d.reversadasMes === 0;
  });
}
