import {
  AlertasInventario,
  CajaAbierta,
  ComparativoVentas,
  ComprasMes,
  DescuentosMes,
  DiferenciasCaja,
  GananciaMes,
  ImpuestosMes,
  MetodosPago,
  PerdidasMes,
  ProductosSinVenta,
  ResumenArea,
  TopProducto,
  UltimaVenta,
  ValorInventario,
  VentaDia,
  VentaHora,
  VentasUsuario,
} from '../../domain/dashboard.model';

export interface DashboardRepository {
  getComparativo(): Promise<ComparativoVentas>;
  getTotalReversosHoy(): Promise<number>;
  getVentasPorDia(dias: number): Promise<VentaDia[]>;
  getVentasPorHora(dias: number): Promise<VentaHora[]>;
  getMetodosPago(): Promise<MetodosPago>;
  getGananciaMes(): Promise<GananciaMes>;
  getUltimasVentas(): Promise<UltimaVenta[]>;
  getTopProductosMes(): Promise<TopProducto[]>;
  getResumenPorArea(): Promise<ResumenArea[]>;
  getAlertasInventario(): Promise<AlertasInventario>;
  getValorInventario(): Promise<ValorInventario>;
  getProductosSinVenta(dias: number): Promise<ProductosSinVenta>;
  getPerdidasMes(): Promise<PerdidasMes>;
  getCajasAbiertas(): Promise<CajaAbierta[]>;
  getDiferenciasCajaMes(): Promise<DiferenciasCaja>;
  getDescuentosMes(): Promise<DescuentosMes>;
  getVentasPorUsuario(): Promise<VentasUsuario[]>;
  getComprasMes(): Promise<ComprasMes>;
  /** null si el negocio no es responsable de IVA (el widget no se muestra). */
  getImpuestosMes(): Promise<ImpuestosMes | null>;
}
