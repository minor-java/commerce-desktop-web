import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { comparar } from '../../utils/formato-dashboard';

/** Periodo anterior contra el que se compara el valor de la tarjeta. */
export interface PeriodoAnterior {
  valor: number;
  /** Texto del periodo: "el lunes pasado", "el mes pasado a la misma fecha". */
  texto: string;
}

@Component({
  selector: 'app-kpi-card',
  imports: [DecimalPipe],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiCardComponent {
  readonly titulo = input.required<string>();
  readonly valor = input<number | null>(null);
  readonly tipo = input<'money' | 'count'>('count');
  readonly color = input<'blue' | 'green' | 'indigo' | 'orange' | 'rose'>('blue');
  readonly subtitulo = input('');
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
  readonly anterior = input<PeriodoAnterior | null>(null);

  protected readonly comparacion = computed(() => {
    const anterior = this.anterior();
    const valor = this.valor();
    if (!anterior || valor == null) return null;
    return comparar(valor, anterior.valor);
  });
}
