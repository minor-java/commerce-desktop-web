import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GananciaMes } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Ganancia bruta del mes: lo vendido menos devoluciones, impuestos y costo de lo vendido. */
@Component({
  selector: 'app-ganancia-mes',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './ganancia-mes.component.html',
  styleUrl: './ganancia-mes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GananciaMesComponent {
  readonly datos = input<GananciaMes | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
}
