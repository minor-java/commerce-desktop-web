import { inject, Injectable } from '@angular/core';
import { VENTAS_DIA_REPOSITORY } from '../ports/ventas-dia.repository.token';
import { VentasDia } from '../../domain/ventas-dia.model';

/** Ventas de una fecha (AAAA-MM-DD) en todas las cajas. Se provee en reportes.routes. */
@Injectable()
export class ObtenerVentasDiaUseCase {
  private readonly repo = inject(VENTAS_DIA_REPOSITORY);

  execute(fecha: string): Promise<VentasDia> {
    return this.repo.obtener(fecha);
  }
}
