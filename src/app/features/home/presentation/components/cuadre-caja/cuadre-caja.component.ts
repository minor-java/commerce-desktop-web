import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { DiferenciasCaja } from '../../../domain/dashboard.model';
import { WidgetMarcoComponent } from '../widget-marco/widget-marco.component';

/** Faltantes y sobrantes en los cierres de caja del mes, por usuario. */
@Component({
  selector: 'app-cuadre-caja',
  imports: [DecimalPipe, WidgetMarcoComponent],
  templateUrl: './cuadre-caja.component.html',
  styleUrl: './cuadre-caja.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CuadreCajaComponent {
  readonly datos = input<DiferenciasCaja | null>(null);
  readonly cargando = input(false);
  readonly error = input<string | null>(null);

  protected readonly sinCierres = computed(() => !!this.datos() && this.datos()!.cierres === 0);
  protected readonly cuadrado = computed(() => !!this.datos() && this.datos()!.cierres > 0 && this.datos()!.cierresConDiferencia === 0);
}
