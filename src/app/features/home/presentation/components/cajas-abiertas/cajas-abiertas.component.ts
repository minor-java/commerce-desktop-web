import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CajaAbierta } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';
import { duracion, mismoDia } from '../../utils/formato-dashboard';

/** Más de estas horas abierta sugiere un cierre olvidado. */
const HORAS_ALERTA = 12;
const HORA = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });
const FECHA_HORA = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: '2-digit', hour: 'numeric', minute: '2-digit' });

/** Cajas abiertas ahora, la más antigua primero, con el efectivo que debería haber. */
@Component({
  selector: 'app-cajas-abiertas',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './cajas-abiertas.component.html',
  styleUrl: './cajas-abiertas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CajasAbiertasComponent {
  readonly cajas = input<CajaAbierta[] | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly vacio = computed(() => !!this.cajas() && this.cajas()!.length === 0);

  protected readonly filas = computed(() => {
    const ahora = new Date();
    return (this.cajas() ?? []).map(c => {
      const apertura = new Date(c.fechaApertura);
      const minutos = (ahora.getTime() - apertura.getTime()) / 60000;
      return {
        caja: c,
        desde: mismoDia(apertura, ahora) ? HORA.format(apertura) : FECHA_HORA.format(apertura),
        duracion: duracion(minutos),
        olvidada: minutos > HORAS_ALERTA * 60,
      };
    });
  });
}
