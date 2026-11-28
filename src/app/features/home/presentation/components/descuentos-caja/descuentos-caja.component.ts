import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DescuentosMes } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Lo que se dejó de cobrar en el mes al bajar precios en caja. */
@Component({
  selector: 'app-descuentos-caja',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './descuentos-caja.component.html',
  styleUrl: './descuentos-caja.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DescuentosCajaComponent {
  readonly datos = input<DescuentosMes | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
}
