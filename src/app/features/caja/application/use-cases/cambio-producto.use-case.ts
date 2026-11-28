import { inject, Injectable } from '@angular/core';
import { CAMBIO_REPOSITORY } from '../ports/cambio.repository.token';
import { BusquedaDevolucionProducto } from '../../domain/devolucion-producto.model';
import { CambioProductoRequest, CambioProductoResultado, VentaCambio } from '../../domain/cambio-producto.model';

@Injectable({ providedIn: 'root' })
export class CambioProductoUseCase {
  private readonly repo = inject(CAMBIO_REPOSITORY);

  consultarVenta(ventaId: number): Promise<VentaCambio> {
    return this.repo.consultarVenta(ventaId);
  }

  buscarPorProducto(texto: string): Promise<BusquedaDevolucionProducto> {
    return this.repo.buscarPorProducto(texto);
  }

  registrar(request: CambioProductoRequest): Promise<CambioProductoResultado> {
    return this.repo.registrar(request);
  }
}
