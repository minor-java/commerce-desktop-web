import { VentaProductoDevolucion } from './devolucion-producto.model';
import { LineaTicket } from './venta.model';

export type MetodoPagoCambio = 'EFECTIVO' | 'TRANSFERENCIA';

/** Venta buscada por su código para un cambio (GET /cambios/venta/{id}). */
export interface VentaCambio {
  ventaId: number;
  fechaVenta: string;
  total: number;
  cajaId: number | null;
  receptorNombre: string | null;
  lineas: VentaProductoDevolucion[];
}

export interface CambioProductoRequest {
  /** Líneas que el cliente devuelve, todas de la misma venta. */
  devoluciones: { ventaDetalleId: number; cantidad: number }[];
  /** Lo que se lleva, como en una venta. */
  productos: { productoId?: number; comboId?: number; cantidad: number }[];
  /** Solo si lo nuevo vale más que lo devuelto. */
  metodoPagoDiferencia?: MetodoPagoCambio;
}

export interface CambioProductoResultado {
  id: number;
  ventaOrigenId: number;
  ventaNuevaId: number;
  valorDevuelto: number;
  valorNuevo: number;
  /** > 0 lo pagó el cliente; < 0 se le entregó en efectivo. */
  diferencia: number;
  metodoPagoDiferencia: MetodoPagoCambio | null;
  ticket: LineaTicket[];
}
