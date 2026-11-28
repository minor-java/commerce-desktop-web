import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MetodosPago } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';
import { nombreMetodoPago } from '../../utils/formato-dashboard';

/** Colores de los segmentos: tokens del tema, en orden de mayor a menor. */
const COLORES = [
  'var(--color-accent)',
  'var(--color-gold)',
  'var(--color-primary)',
  'var(--color-gold-soft)',
  'var(--color-accent-hover)',
  'var(--color-text-muted)',
];
const RADIO = 42;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

/** Dona con el reparto de lo vendido por método de pago, hoy o en el mes. */
@Component({
  selector: 'app-metodos-pago',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './metodos-pago.component.html',
  styleUrl: './metodos-pago.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetodosPagoComponent {
  readonly datos = input<MetodosPago | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly periodo = signal<'hoy' | 'mes'>('mes');
  protected readonly radio = RADIO;
  protected readonly circunferencia = CIRCUNFERENCIA;

  private readonly metodos = computed(() => this.datos()?.[this.periodo()] ?? []);

  protected readonly total = computed(() => this.metodos().reduce((a, m) => a + m.total, 0));

  protected readonly segmentos = computed(() => {
    const total = this.total();
    let acumulado = 0;
    return [...this.metodos()]
      .sort((a, b) => b.total - a.total)
      .map((m, i) => {
        const fraccion = total > 0 ? m.total / total : 0;
        const segmento = {
          clave: m.metodo ?? '—',
          nombre: nombreMetodoPago(m.metodo),
          cantidad: m.cantidad,
          total: m.total,
          porcentaje: fraccion * 100,
          color: COLORES[i % COLORES.length],
          largo: fraccion * CIRCUNFERENCIA,
          desfase: -acumulado * CIRCUNFERENCIA,
        };
        acumulado += fraccion;
        return segmento;
      });
  });

  protected readonly vacio = computed(() => !!this.datos() && this.total() === 0);

  protected elegir(periodo: 'hoy' | 'mes'): void {
    this.periodo.set(periodo);
  }
}
