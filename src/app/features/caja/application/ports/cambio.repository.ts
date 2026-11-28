import { BusquedaDevolucionProducto } from '../../domain/devolucion-producto.model';
import { CambioProductoRequest, CambioProductoResultado, VentaCambio } from '../../domain/cambio-producto.model';

export interface CambioRepository {
  consultarVenta(ventaId: number): Promise<VentaCambio>;
  buscarPorProducto(texto: string): Promise<BusquedaDevolucionProducto>;
  registrar(request: CambioProductoRequest): Promise<CambioProductoResultado>;
}
