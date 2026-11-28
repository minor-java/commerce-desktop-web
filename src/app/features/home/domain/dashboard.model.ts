export interface TopProducto {
  productoId: number | null;
  comboId: number | null;
  nombre: string;
  cantidadVendida: number;
  totalVendido: number;
}

export interface ItemUltimaVenta {
  nombre: string;
  cantidad: number;
  combo: boolean;
}

export interface UltimaVenta {
  id: number;
  total: number;
  fechaCreacion: string;
  cantidadItems: number;
  productos: ItemUltimaVenta[];
  /** Alguna línea se cobró por debajo de su precio de lista. */
  precioModificado: boolean;
}

/** Fila del detalle por área. areaNegocioId null = productos sin área asignada. */
export interface ResumenArea {
  areaNegocioId: number | null;
  nombre: string;
  activa: boolean;
  totalVendidoHoy: number;
  totalReversosHoy: number;
  totalVendidoMes: number;
  /** Ventas distintas que incluyeron el área (una venta mixta cuenta en cada área). */
  cantidadVentasMes: number;
  totalImpuestoMes: number;
}

/** Periodos anteriores cortados a la misma hora de ahora. */
export interface ComparativoVentas {
  vendidoHoy: number;
  ventasHoy: number;
  vendidoSemanaPasada: number;
  ventasSemanaPasada: number;
  vendidoMes: number;
  ventasMes: number;
  vendidoMesAnterior: number;
  ventasMesAnterior: number;
}

export interface VentaDia {
  /** yyyy-MM-dd en hora local. */
  fecha: string;
  total: number;
  cantidad: number;
}

export interface VentaHora {
  hora: number;
  cantidad: number;
  total: number;
}

export interface MetodoPagoVentas {
  /** En mayúsculas; null = sin método. */
  metodo: string | null;
  cantidad: number;
  total: number;
}

export interface MetodosPago {
  hoy: MetodoPagoVentas[];
  mes: MetodoPagoVentas[];
}

export interface GananciaMes {
  ventas: number;
  devoluciones: number;
  impuestos: number;
  ingresoNeto: number;
  costoVendido: number;
  ganancia: number;
  /** % sobre el ingreso neto; null si no hubo ingreso. */
  margen: number | null;
  productosSinCosto: number;
}

export interface AlertasInventario {
  agotados: number;
  negativos: number;
  productos: { productoId: number; nombre: string; stock: number }[];
}

/** GET /movimientos/stock/resumen. */
export interface ValorInventario {
  totalProductos: number;
  costoTotalInventario: number;
  valorVentaTotal: number;
  margenBrutoTotal: number;
}

export interface ProductosSinVenta {
  dias: number;
  cantidad: number;
  capitalQuieto: number;
  productos: {
    productoId: number;
    nombre: string;
    stock: number;
    costo: number;
    /** null = nunca vendido. */
    ultimaVenta: string | null;
  }[];
}

export interface PerdidasMes {
  total: number;
  registros: number;
  productos: { productoId: number; nombre: string; unidades: number; costo: number }[];
}

export interface CajaAbierta {
  cajaId: number;
  usuario: string;
  fechaApertura: string;
  montoInicial: number;
  ventas: number;
  transferencias: number;
  efectivoEsperado: number;
}

export interface DiferenciasCaja {
  cierres: number;
  cierresConDiferencia: number;
  faltante: number;
  sobrante: number;
  porUsuario: { usuario: string; cierres: number; faltante: number; sobrante: number }[];
}

export interface DescuentosMes {
  total: number;
  lineas: number;
  ventas: number;
  porUsuario: { usuario: string; total: number; lineas: number }[];
}

export interface VentasUsuario {
  usuarioId: number;
  usuario: string;
  total: number;
  cantidad: number;
}

export interface ComprasMes {
  totalMes: number;
  cantidad: number;
  reversadasMes: number;
  netoMes: number;
  netoMesAnterior: number;
  vendidoMes: number;
}

/** Neto del mes por tipo de impuesto (de GET /reportes/impuestos). */
export interface ImpuestosMes {
  totales: { tipo: string; netoBase: number; netoImpuesto: number }[];
}
