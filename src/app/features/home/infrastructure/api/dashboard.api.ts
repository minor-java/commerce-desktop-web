import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DashboardRepository } from '../../application/ports/dashboard.repository';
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
import { NegocioService } from '../../../../core/negocio/negocio.service';
import { environment } from '../../../../../environments/environment';

@Injectable()
export class DashboardApi implements DashboardRepository {
  private readonly http = inject(HttpClient);
  private readonly negocio = inject(NegocioService);
  private readonly api = environment.apiUrl;
  private readonly dashboardUrl = `${environment.apiUrl}/dashboard`;
  private readonly ventaUrl = `${environment.apiUrl}/venta`;

  private get<T>(url: string, params?: HttpParams): Promise<T> {
    return firstValueFrom(this.http.get<T>(url, { params }));
  }

  private dias(dias: number): HttpParams {
    return new HttpParams().set('dias', dias);
  }

  getComparativo(): Promise<ComparativoVentas> {
    return this.get(`${this.dashboardUrl}/comparativo`);
  }

  getTotalReversosHoy(): Promise<number> {
    return this.get(`${this.api}/reversos/total-hoy`);
  }

  getVentasPorDia(dias: number): Promise<VentaDia[]> {
    return this.get(`${this.dashboardUrl}/ventas-por-dia`, this.dias(dias));
  }

  getVentasPorHora(dias: number): Promise<VentaHora[]> {
    return this.get(`${this.dashboardUrl}/ventas-por-hora`, this.dias(dias));
  }

  getMetodosPago(): Promise<MetodosPago> {
    return this.get(`${this.dashboardUrl}/metodos-pago`);
  }

  getGananciaMes(): Promise<GananciaMes> {
    return this.get(`${this.dashboardUrl}/ganancia-mes`);
  }

  getUltimasVentas(): Promise<UltimaVenta[]> {
    return this.get(`${this.ventaUrl}/ultimas-ventas`);
  }

  getTopProductosMes(): Promise<TopProducto[]> {
    return this.get(`${this.ventaUrl}/top-productos-mes`);
  }

  getResumenPorArea(): Promise<ResumenArea[]> {
    return this.get(`${this.ventaUrl}/resumen-por-area`);
  }

  getAlertasInventario(): Promise<AlertasInventario> {
    return this.get(`${this.dashboardUrl}/alertas-inventario`);
  }

  getValorInventario(): Promise<ValorInventario> {
    return this.get(`${this.api}/movimientos/stock/resumen`);
  }

  getProductosSinVenta(dias: number): Promise<ProductosSinVenta> {
    return this.get(`${this.dashboardUrl}/productos-sin-venta`, this.dias(dias));
  }

  getPerdidasMes(): Promise<PerdidasMes> {
    return this.get(`${this.dashboardUrl}/perdidas-mes`);
  }

  getCajasAbiertas(): Promise<CajaAbierta[]> {
    return this.get(`${this.dashboardUrl}/cajas-abiertas`);
  }

  getDiferenciasCajaMes(): Promise<DiferenciasCaja> {
    return this.get(`${this.dashboardUrl}/diferencias-caja-mes`);
  }

  getDescuentosMes(): Promise<DescuentosMes> {
    return this.get(`${this.dashboardUrl}/descuentos-mes`);
  }

  getVentasPorUsuario(): Promise<VentasUsuario[]> {
    return this.get(`${this.dashboardUrl}/ventas-por-usuario`);
  }

  getComprasMes(): Promise<ComprasMes> {
    return this.get(`${this.dashboardUrl}/compras-mes`);
  }

  /** Reutiliza el reporte de impuestos (día 1 del mes a hoy) solo si el negocio es responsable de IVA. */
  async getImpuestosMes(): Promise<ImpuestosMes | null> {
    const vigentes = await this.negocio.impuestosVigentes();
    if (!vigentes.responsableIva) return null;
    const hoy = new Date();
    const params = new HttpParams()
      .set('desde', fechaIsoLocal(new Date(hoy.getFullYear(), hoy.getMonth(), 1)))
      .set('hasta', fechaIsoLocal(hoy));
    return this.get(`${this.api}/reportes/impuestos`, params);
  }
}

/** yyyy-MM-dd en hora local (toISOString usaría UTC y podría cambiar el día). */
function fechaIsoLocal(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}
