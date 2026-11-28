import { ChangeDetectionStrategy, Component, computed, inject, input, LOCALE_ID } from '@angular/core';
import { VentaHora } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';
import { hora12Corta, pesos, rangoHora } from '../../utils/formato-dashboard';

/**
 * Cantidad de ventas por hora del día acumulada en los últimos 30 días (para planear
 * turnos). Solo se dibuja el tramo del día con ventas, más una hora a cada lado.
 */
@Component({
  selector: 'app-horas-pico',
  imports: [WidgetMarcoComponent],
  templateUrl: './horas-pico.component.html',
  styleUrl: './horas-pico.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HorasPicoComponent {
  private readonly locale = inject(LOCALE_ID);

  readonly horas = input<VentaHora[] | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  private readonly conVentas = computed(() => (this.horas() ?? []).filter(h => h.cantidad > 0));

  protected readonly vacio = computed(() => !!this.horas() && this.conVentas().length === 0);

  protected readonly pico = computed(() => {
    const lista = this.conVentas();
    if (!lista.length) return null;
    const max = lista.reduce((m, h) => (h.cantidad > m.cantidad ? h : m));
    return { hora: max.hora, cantidad: max.cantidad, rango: rangoHora(max.hora) };
  });

  protected readonly barras = computed(() => {
    const lista = this.conVentas();
    if (!lista.length) return [];
    const desde = Math.max(0, Math.min(...lista.map(h => h.hora)) - 1);
    const hasta = Math.min(23, Math.max(...lista.map(h => h.hora)) + 1);
    const max = Math.max(...lista.map(h => h.cantidad));
    const porHora = new Map((this.horas() ?? []).map(h => [h.hora, h]));
    const pico = this.pico()?.hora;
    const barras = [];
    for (let hora = desde; hora <= hasta; hora++) {
      const h = porHora.get(hora) ?? { hora, cantidad: 0, total: 0 };
      barras.push({
        hora,
        alto: h.cantidad > 0 ? Math.max(2, (h.cantidad / max) * 100) : 0,
        pico: hora === pico,
        etiqueta: hora12Corta(hora),
        detalle: `${rangoHora(hora)}: ${h.cantidad} ${h.cantidad === 1 ? 'venta' : 'ventas'}, $ ${pesos(h.total, this.locale)}`,
      });
    }
    return barras;
  });
}
