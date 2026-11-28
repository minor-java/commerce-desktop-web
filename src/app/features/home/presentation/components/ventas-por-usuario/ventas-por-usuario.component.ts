import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { VentasUsuario } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Ranking de usuarios por lo vendido en el mes. Solo se muestra si vende más de una persona. */
@Component({
  selector: 'app-ventas-por-usuario',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './ventas-por-usuario.component.html',
  styleUrl: './ventas-por-usuario.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentasPorUsuarioComponent {
  readonly usuarios = input<VentasUsuario[] | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly visible = computed(() => this.cargando() || !!this.error() || (this.usuarios()?.length ?? 0) > 1);

  protected readonly filas = computed(() => {
    const lista = this.usuarios() ?? [];
    const total = lista.reduce((a, u) => a + u.total, 0);
    return lista.map(u => ({
      usuario: u,
      porcentaje: total > 0 ? (u.total / total) * 100 : 0,
      ticket: u.cantidad > 0 ? u.total / u.cantidad : 0,
    }));
  });
}
