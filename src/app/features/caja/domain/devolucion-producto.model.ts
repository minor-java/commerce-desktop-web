/** Una línea de venta donde aparece el producto buscado (GET /reversos/venta/por-producto). */
export interface VentaProductoDevolucion {
  ventaDetalleId: number;
  ventaId: number;
  fechaVenta: string;
  cajaId: number | null;
  cajaAbierta: boolean;
  /** La venta es de la caja abierta del usuario. */
  cajaPropia: boolean;
  vendidoPor: string | null;
  productoId: number | null;
  comboId: number | null;
  /** Producto con su presentación, o nombre del combo. */
  nombre: string;
  metodoPago: string | null;
  cantidadVendida: number;
  cantidadDevuelta: number;
  /** Tope a devolver (en combos, unidades de combo completas). */
  disponible: number;
  precioUnitario: number;
}

export interface BusquedaDevolucionProducto {
  /** Ventana configurada en Parámetros de venta (1 a 4 días). */
  dias: number;
  /** Se buscó desde esta fecha y hora. */
  desde: string;
  /** Hay más resultados de los mostrados. */
  truncado: boolean;
  resultados: VentaProductoDevolucion[];
}
