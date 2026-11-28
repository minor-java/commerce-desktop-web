import { ChangeDetectionStrategy, Component, computed, inject, input, LOCALE_ID, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { VentaDia } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';
import { fechaLocal, mismoDia, pesos } from '../../utils/formato-dashboard';

/** Alto mínimo (%) de una barra con ventas, para que no desaparezca junto a días grandes. */
const ALTO_MINIMO = 2;
const DIA_SEMANA = new Intl.DateTimeFormat('es-CO', { weekday: 'short' });
const FECHA_LARGA = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'short' });
const FECHA_CORTA = new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short' });

/** Total vendido por día. Se consultan 30 días y el selector recorta en pantalla. */
@Component({
  selector: 'app-tendencia-ventas',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './tendencia-ventas.component.html',
  styleUrl: './tendencia-ventas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TendenciaVentasComponent {
  private readonly locale = inject(LOCALE_ID);

  readonly dias = input<VentaDia[] | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly rango = signal<7 | 30>(7);

  private readonly visibles = computed(() => (this.dias() ?? []).slice(-this.rango()));

  protected readonly barras = computed(() => {
    const lista = this.visibles();
    const max = Math.max(0, ...lista.map(d => d.total));
    const hoy = new Date();
    const n = lista.length;
    return lista.map((d, i) => {
      const fecha = fechaLocal(d.fecha);
      const desdeHoy = n - 1 - i;
      const alto = max > 0 ? (d.total / max) * 100 : 0;
      return {
        fecha: d.fecha,
        alto: d.total > 0 ? Math.max(ALTO_MINIMO, alto) : 0,
        hoy: mismoDia(fecha, hoy),
        etiqueta: this.rango() === 7
          ? DIA_SEMANA.format(fecha).replace('.', '')
          : desdeHoy % 5 === 0 ? String(fecha.getDate()) : '',
        detalle: `${FECHA_LARGA.format(fecha).replace('.', '')}: $ ${pesos(d.total, this.locale)}, ${d.cantidad} ${d.cantidad === 1 ? 'venta' : 'ventas'}`,
      };
    });
  });

  protected readonly resumen = computed(() => {
    const lista = this.visibles();
    const total = lista.reduce((a, d) => a + d.total, 0);
    const ventas = lista.reduce((a, d) => a + d.cantidad, 0);
    const mejor = lista.reduce<VentaDia | null>((m, d) => (d.total > 0 && (!m || d.total > m.total) ? d : m), null);
    return {
      total,
      ventas,
      promedio: lista.length ? total / lista.length : 0,
      mejorDia: mejor ? FECHA_CORTA.format(fechaLocal(mejor.fecha)).replace('.', '') : null,
    };
  });

  protected readonly sinVentas = computed(() => this.resumen().ventas === 0);

  protected elegir(rango: 7 | 30): void {
    this.rango.set(rango);
  }
}
