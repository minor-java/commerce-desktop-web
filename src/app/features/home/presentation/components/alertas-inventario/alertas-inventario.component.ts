import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AlertasInventario } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Productos activos agotados o en negativo (vendidos sin stock registrado). */
@Component({
  selector: 'app-alertas-inventario',
  imports: [DecimalPipe, RouterLink, WidgetMarcoComponent],
  templateUrl: './alertas-inventario.component.html',
  styleUrl: './alertas-inventario.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertasInventarioComponent {
  readonly datos = input<AlertasInventario | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly total = computed(() => (this.datos()?.agotados ?? 0) + (this.datos()?.negativos ?? 0));
  protected readonly restantes = computed(() => this.total() - (this.datos()?.productos.length ?? 0));
  protected readonly vacio = computed(() => !!this.datos() && this.total() === 0);
}
