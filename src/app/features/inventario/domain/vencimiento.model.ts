/** Semáforo de un lote (ver LoteResponse en el backend). */
export type Semaforo = 'VENCIDO' | 'RETIRO' | 'AVISO' | 'OK' | 'SIN_FECHA';

export type MotivoRetiro = 'DEVOLUCION_PROVEEDOR' | 'BAJA_VENCIMIENTO';

export interface Lote {
  id: number;
  productoId: number;
  producto: string | null;
  codigoLote: string | null;
  /** yyyy-MM-dd; null = lote "sin fecha" (stock anterior al control). */
  fechaVencimiento: string | null;
  /** Último día en que se puede vender. */
  fechaLimiteVenta: string | null;
  diasRetiro: number;
  diasParaVencer: number | null;
  /** Días hasta entrar en retiro (<= 0: ya está en retiro). */
  diasParaRetiro: number | null;
  cantidadInicial: number;
  cantidadDisponible: number;
  semaforo: Semaforo;
  vendible: boolean;
  proveedor: string | null;
  fechaEntrada: string;
}

export interface Vencimientos {
  lotes: Lote[];
  conteo: Record<Semaforo, number>;
  diasRetiroGeneral: number;
  diasAviso: number;
  bloquearVentaRetiro: boolean;
}

export interface ProductoLotes {
  productoId: number;
  producto: string;
  controlaVencimiento: boolean;
  /** Propios del producto; null = los generales. */
  diasRetiroVencimiento: number | null;
  diasRetiroEfectivo: number;
  stock: number;
  lotes: Lote[];
}

export const SEMAFOROS: { valor: Semaforo; etiqueta: string; ayuda: string }[] = [
  { valor: 'VENCIDO', etiqueta: 'Vencidos', ayuda: 'Ya pasó la fecha: no se venden' },
  { valor: 'RETIRO', etiqueta: 'En retiro', ayuda: 'Dentro de los días de retiro: devolver al proveedor' },
  { valor: 'AVISO', etiqueta: 'Por entrar a retiro', ayuda: 'Entran a retiro pronto' },
  { valor: 'OK', etiqueta: 'Al día', ayuda: 'Lejos del vencimiento' },
  { valor: 'SIN_FECHA', etiqueta: 'Sin fecha', ayuda: 'Stock anterior al control: asígnele la fecha' },
];

/** Devolución al proveedor y lo que ya repuso (ver DevolucionProveedorResponse). */
export interface DevolucionProveedor {
  /** Id del movimiento DEVOLUCION_PROVEEDOR. */
  movimientoId: number;
  fecha: string;
  productoId: number;
  producto: string;
  loteId: number | null;
  codigoLote: string | null;
  fechaVencimiento: string | null;
  proveedor: string | null;
  /** La reposición entra a este costo (el de lo devuelto). */
  costoUnitario: number;
  devuelto: number;
  repuesto: number;
  pendiente: number;
  valorPendiente: number;
  ultimaReposicion: string | null;
}
