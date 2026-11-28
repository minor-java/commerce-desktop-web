import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ImpuestosMes } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Impuesto neto del mes por tipo (generado menos devuelto). Solo si el negocio es responsable de IVA. */
@Component({
  selector: 'app-impuestos-mes',
  imports: [DecimalPipe, RouterLink, WidgetMarcoComponent],
  templateUrl: './impuestos-mes.component.html',
  styleUrl: './impuestos-mes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImpuestosMesComponent {
  readonly datos = input<ImpuestosMes | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly porPagar = computed(() =>
    (this.datos()?.totales ?? []).reduce((a, t) => a + t.netoImpuesto, 0),
  );
}
