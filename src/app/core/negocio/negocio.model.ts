export type TipoImpuesto = 'IVA' | 'INC';
export type ClasificacionImpuesto = 'GRAVADO' | 'EXENTO' | 'EXCLUIDO';

export interface TarifaImpuesto {
  id: number;
  nombre: string;
  tipo: TipoImpuesto;
  clasificacion: ClasificacionImpuesto;
  porcentaje: number;
  activo: boolean;
  porDefecto: boolean;
}

/** GET /impuestos/vigentes: lo que necesitan los formularios con selector de tarifa. */
export interface ImpuestosVigentes {
  responsableIva: boolean;
  tarifaPorDefectoId: number | null;
  /** Solo activas (las que se pueden asignar). */
  tarifas: TarifaImpuesto[];
}

/** GET /parametros-venta. */
export interface ParametrosVenta {
  /** 0 = sin redondeo, 1 = al peso, 50, 100, 500 o 1000. */
  redondeoTotal: number;
  venderSinStock: boolean;
  /** % máximo de descuento al bajar el precio (null = sin límite). */
  descuentoMaximo: number | null;
  receptorObligatorio: boolean;
  pagoEfectivo: boolean;
  pagoTransferencia: boolean;
  /** Días antes del vencimiento en que un lote se retira / devuelve al proveedor. */
  diasRetiroVencimiento: number;
  /** Semáforo amarillo: días antes de entrar en retiro. */
  diasAvisoVencimiento: number;
  /** No vender lotes en periodo de retiro (los vencidos nunca se venden). */
  bloquearVentaRetiro: boolean;
  /** Caja > Devolución por producto habilitada para el negocio. */
  devolucionPorProducto: boolean;
  /** Ventana de búsqueda de la devolución por producto: 1 a 4 días contados desde ahora. */
  diasDevolucionProducto: number;
  /** Caja > Cambio de producto habilitado para el negocio (apagado por defecto). */
  cambioProducto: boolean;
  responsableIva: boolean;
  fechaActualizacion?: string | null;
  usuarioActualizacion?: string | null;
}

export const PARAMETROS_VENTA_POR_DEFECTO: ParametrosVenta = {
  redondeoTotal: 0,
  venderSinStock: false,
  descuentoMaximo: null,
  receptorObligatorio: false,
  pagoEfectivo: true,
  pagoTransferencia: true,
  diasRetiroVencimiento: 90,
  diasAvisoVencimiento: 30,
  bloquearVentaRetiro: true,
  devolucionPorProducto: true,
  diasDevolucionProducto: 1,
  cambioProducto: false,
  responsableIva: false,
};

/** Redondea el total igual que el backend (CalculadoraImpuestos.redondearTotal, HALF_UP). */
export function redondearTotal(total: number, multiplo: number): number {
  if (multiplo <= 0) return total;
  return Math.round(total / multiplo + Number.EPSILON) * multiplo;
}
