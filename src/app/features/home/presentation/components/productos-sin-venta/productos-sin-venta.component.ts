import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ProductosSinVenta } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Productos con stock que no se venden hace más de 30 días (capital quieto). */
@Component({
  selector: 'app-productos-sin-venta',
  imports: [DatePipe, DecimalPipe, WidgetMarcoComponent],
  templateUrl: './productos-sin-venta.component.html',
  styleUrl: './productos-sin-venta.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductosSinVentaComponent {
  readonly datos = input<ProductosSinVenta | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
}
