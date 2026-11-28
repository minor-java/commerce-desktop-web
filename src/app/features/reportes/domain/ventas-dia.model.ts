export type TipoFilaVentasDia = 'PRODUCTO' | 'COMBO';

export interface ResumenVentasDia {
  totalVendido: number;
  numeroVentas: number;
  ticketPromedio: number;
  /** Dinero devuelto en devoluciones hechas ese día (de ventas de cualquier fecha). */
  totalDevuelto: number;
  neto: number;
  cajasAbiertas: number;
}

export interface CajaVentasDia {
  id: number;
  usuario: string | null;
  abierta: boolean;
  apertura: string;
  cierre: string | null;
  numeroVentas: number;
  totalVendido: number;
}

export interface FilaVentasDia {
  tipo: TipoFilaVentasDia;
  id: number;
  nombre: string;
  presentacionValor: number | null;
  presentacionUnidad: string | null;
  area: string | null;
  activo: boolean;
  cantidadVendida: number;
  /** Solo productos: unidades que salieron dentro de combos. */
  cantidadEnCombos: number;
  cantidadDevuelta: number;
  cantidadNeta: number;
  numeroVentas: number;
  totalVendido: number;
  totalDevuelto: number;
  totalNeto: number;
  /** Solo productos y solo para hoy. */
  stockActual: number | null;
}

export interface VentasDia {
  fecha: string;
  esHoy: boolean;
  resumen: ResumenVentasDia;
  cajas: CajaVentasDia[];
  filas: FilaVentasDia[];
}
