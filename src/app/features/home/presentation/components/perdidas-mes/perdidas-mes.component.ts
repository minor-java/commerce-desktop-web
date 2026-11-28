import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { PerdidasMes } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Bajas de inventario del mes a costo, descontando las reversadas. */
@Component({
  selector: 'app-perdidas-mes',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './perdidas-mes.component.html',
  styleUrl: './perdidas-mes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerdidasMesComponent {
  readonly datos = input<PerdidasMes | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
}
