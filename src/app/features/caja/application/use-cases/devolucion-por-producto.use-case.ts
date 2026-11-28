import { inject, Injectable } from '@angular/core';
import { VENTA_REPOSITORY } from '../ports/venta.repository.token';
import { BusquedaDevolucionProducto } from '../../domain/devolucion-producto.model';

@Injectable({ providedIn: 'root' })
export class DevolucionPorProductoUseCase {
  private readonly repo = inject(VENTA_REPOSITORY);

  buscar(texto: string): Promise<BusquedaDevolucionProducto> {
    return this.repo.buscarDevolucionPorProducto(texto);
  }

  devolver(ventaDetalleId: number, cantidadReversada: number): Promise<void> {
    return this.repo.devolverPorProducto(ventaDetalleId, cantidadReversada);
  }
}
