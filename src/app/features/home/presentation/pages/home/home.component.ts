import { ChangeDetectionStrategy, Component, computed, inject, LOCALE_ID, ProviderToken } from '@angular/core';
import { AuthService } from '../../../../../core/auth/auth.service';
import { PERMISOS } from '../../../../../core/auth/permisos';
import { GetComparativoUseCase } from '../../../application/use-cases/get-comparativo.use-case';
import { GetTotalReversosHoyUseCase } from '../../../application/use-cases/get-total-reversos-hoy.use-case';
import { GetVentasPorDiaUseCase } from '../../../application/use-cases/get-ventas-por-dia.use-case';
import { GetVentasPorHoraUseCase } from '../../../application/use-cases/get-ventas-por-hora.use-case';
import { GetMetodosPagoUseCase } from '../../../application/use-cases/get-metodos-pago.use-case';
import { GetGananciaMesUseCase } from '../../../application/use-cases/get-ganancia-mes.use-case';
import { GetTopProductosMesUseCase } from '../../../application/use-cases/get-top-productos-mes.use-case';
import { GetUltimasVentasUseCase } from '../../../application/use-cases/get-ultimas-ventas.use-case';
import { GetResumenPorAreaUseCase } from '../../../application/use-cases/get-resumen-por-area.use-case';
import { GetAlertasInventarioUseCase } from '../../../application/use-cases/get-alertas-inventario.use-case';
import { GetValorInventarioUseCase } from '../../../application/use-cases/get-valor-inventario.use-case';
import { GetProductosSinVentaUseCase } from '../../../application/use-cases/get-productos-sin-venta.use-case';
import { GetPerdidasMesUseCase } from '../../../application/use-cases/get-perdidas-mes.use-case';
import { GetCajasAbiertasUseCase } from '../../../application/use-cases/get-cajas-abiertas.use-case';
import { GetDiferenciasCajaMesUseCase } from '../../../application/use-cases/get-diferencias-caja-mes.use-case';
import { GetDescuentosMesUseCase } from '../../../application/use-cases/get-descuentos-mes.use-case';
import { GetVentasPorUsuarioUseCase } from '../../../application/use-cases/get-ventas-por-usuario.use-case';
import { GetComprasMesUseCase } from '../../../application/use-cases/get-compras-mes.use-case';
import { GetImpuestosMesUseCase } from '../../../application/use-cases/get-impuestos-mes.use-case';
import { cargarWidget } from '../../utils/estado-widget';
import { pesos } from '../../utils/formato-dashboard';
import { KpiCardComponent, PeriodoAnterior } from '../../components/kpi-card/kpi-card.component';
import { TendenciaVentasComponent } from '../../components/tendencia-ventas/tendencia-ventas.component';
import { GananciaMesComponent } from '../../components/ganancia-mes/ganancia-mes.component';
import { MetodosPagoComponent } from '../../components/metodos-pago/metodos-pago.component';
import { HorasPicoComponent } from '../../components/horas-pico/horas-pico.component';
import { TopProductosComponent } from '../../components/top-productos/top-productos.component';
import { UltimasVentasComponent } from '../../components/ultimas-ventas/ultimas-ventas.component';
import { VentasPorAreaComponent } from '../../components/ventas-por-area/ventas-por-area.component';
import { AlertasInventarioComponent } from '../../components/alertas-inventario/alertas-inventario.component';
import { ValorInventarioComponent } from '../../components/valor-inventario/valor-inventario.component';
import { ProductosSinVentaComponent } from '../../components/productos-sin-venta/productos-sin-venta.component';
import { PerdidasMesComponent } from '../../components/perdidas-mes/perdidas-mes.component';
import { CajasAbiertasComponent } from '../../components/cajas-abiertas/cajas-abiertas.component';
import { CuadreCajaComponent } from '../../components/cuadre-caja/cuadre-caja.component';
import { DescuentosCajaComponent } from '../../components/descuentos-caja/descuentos-caja.component';
import { VentasPorUsuarioComponent } from '../../components/ventas-por-usuario/ventas-por-usuario.component';
import { ComprasMesComponent } from '../../components/compras-mes/compras-mes.component';
import { ImpuestosMesComponent } from '../../components/impuestos-mes/impuestos-mes.component';

/** Días que se consultan para tendencia, horas pico y productos sin movimiento. */
const DIAS_HISTORIA = 30;
const MES_PASADO = 'el mes pasado a la misma fecha';

/**
 * Dashboard. Cada widget carga por su cuenta (si uno falla los demás siguen) y los que
 * exigen un permiso de módulo ni se consultan ni se muestran sin él.
 */
@Component({
  selector: 'app-home',
  imports: [
    KpiCardComponent,
    TendenciaVentasComponent,
    GananciaMesComponent,
    MetodosPagoComponent,
    HorasPicoComponent,
    TopProductosComponent,
    UltimasVentasComponent,
    VentasPorAreaComponent,
    AlertasInventarioComponent,
    ValorInventarioComponent,
    ProductosSinVentaComponent,
    PerdidasMesComponent,
    CajasAbiertasComponent,
    CuadreCajaComponent,
    DescuentosCajaComponent,
    VentasPorUsuarioComponent,
    ComprasMesComponent,
    ImpuestosMesComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly auth = inject(AuthService);
  private readonly locale = inject(LOCALE_ID);

  // ---- Permisos de módulo (el dashboard completo ya exige DASHBOARD_VER en la ruta) ----
  protected readonly puedeStock = this.auth.tienePermiso(PERMISOS.STOCK_VER);
  protected readonly puedeResumenStock = this.auth.tienePermiso(PERMISOS.STOCK_VER_RESUMEN);
  protected readonly puedeCaja = this.auth.tienePermiso(PERMISOS.CAJA_HISTORIAL);
  protected readonly puedeCompras = this.auth.tienePermiso(PERMISOS.COMPRA_VER);
  protected readonly puedeImpuestos = this.auth.tienePermiso(PERMISOS.REPORTE_IMPUESTOS);
  protected readonly verInventario = this.puedeStock || this.puedeResumenStock;

  // ---- Ventas ----
  protected readonly comparativo = this.cargar(true, GetComparativoUseCase, u => u.execute(),
    'Error al cargar las ventas');
  protected readonly reversosHoy = this.cargar(true, GetTotalReversosHoyUseCase, u => u.execute(),
    'Error al cargar los reversos de hoy');
  protected readonly ventasPorDia = this.cargar(true, GetVentasPorDiaUseCase, u => u.execute(DIAS_HISTORIA),
    'Error al cargar la tendencia de ventas');
  protected readonly ventasPorHora = this.cargar(true, GetVentasPorHoraUseCase, u => u.execute(DIAS_HISTORIA),
    'Error al cargar las horas pico');
  protected readonly metodosPago = this.cargar(true, GetMetodosPagoUseCase, u => u.execute(),
    'Error al cargar los métodos de pago');
  protected readonly ganancia = this.cargar(this.puedeResumenStock, GetGananciaMesUseCase, u => u.execute(),
    'Error al cargar la ganancia del mes');
  protected readonly topProductos = this.cargar(true, GetTopProductosMesUseCase, u => u.execute(),
    'Error al cargar los productos más vendidos');
  protected readonly ultimasVentas = this.cargar(true, GetUltimasVentasUseCase, u => u.execute(),
    'Error al cargar las últimas ventas');
  protected readonly resumenAreas = this.cargar(true, GetResumenPorAreaUseCase, u => u.execute(),
    'Error al cargar el detalle por área');

  // ---- Inventario ----
  protected readonly alertas = this.cargar(this.puedeStock, GetAlertasInventarioUseCase, u => u.execute(),
    'Error al cargar las alertas de inventario');
  protected readonly valorInventario = this.cargar(this.puedeResumenStock, GetValorInventarioUseCase, u => u.execute(),
    'Error al cargar el valor del inventario');
  protected readonly sinVenta = this.cargar(this.puedeResumenStock, GetProductosSinVentaUseCase,
    u => u.execute(DIAS_HISTORIA), 'Error al cargar los productos sin movimiento');
  protected readonly perdidas = this.cargar(this.puedeResumenStock, GetPerdidasMesUseCase, u => u.execute(),
    'Error al cargar las pérdidas del mes');

  // ---- Control de caja y equipo ----
  protected readonly cajasAbiertas = this.cargar(this.puedeCaja, GetCajasAbiertasUseCase, u => u.execute(),
    'Error al cargar las cajas abiertas');
  protected readonly cuadre = this.cargar(this.puedeCaja, GetDiferenciasCajaMesUseCase, u => u.execute(),
    'Error al cargar el cuadre de caja');
  protected readonly descuentos = this.cargar(this.puedeCaja, GetDescuentosMesUseCase, u => u.execute(),
    'Error al cargar los descuentos dados en caja');
  protected readonly ventasUsuario = this.cargar(this.puedeCaja, GetVentasPorUsuarioUseCase, u => u.execute(),
    'Error al cargar las ventas por usuario');

  // ---- Compras e impuestos ----
  protected readonly compras = this.cargar(this.puedeCompras, GetComprasMesUseCase, u => u.execute(),
    'Error al cargar las compras del mes');
  protected readonly impuestos = this.cargar(this.puedeImpuestos, GetImpuestosMesUseCase, u => u.execute(),
    'Error al cargar los impuestos del mes');

  /** El widget de impuestos solo aparece si el negocio es responsable de IVA (la consulta devuelve null si no). */
  protected readonly verImpuestos = computed(() =>
    this.puedeImpuestos && (this.impuestos.cargando() || !!this.impuestos.error() || this.impuestos.datos() !== null),
  );

  protected readonly tituloCompras = computed(() => {
    const impuestos = this.verImpuestos();
    if (this.puedeCompras && impuestos) return 'Compras e impuestos';
    return impuestos ? 'Impuestos' : 'Compras';
  });

  // ---- KPIs ----
  private readonly hoy = new Date();

  protected readonly fechaHoy = this.hoy.toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  private readonly textoSemanaPasada = `el ${this.hoy.toLocaleDateString('es-CO', { weekday: 'long' })} pasado`;

  protected readonly kpis = computed(() => {
    const c = this.comparativo.datos();
    if (!c) return null;
    const ticketMes = c.ventasMes > 0 ? c.vendidoMes / c.ventasMes : 0;
    const ticketMesAnterior = c.ventasMesAnterior > 0 ? c.vendidoMesAnterior / c.ventasMesAnterior : 0;
    const ticketHoy = c.ventasHoy > 0 ? c.vendidoHoy / c.ventasHoy : 0;
    return {
      vendidoHoy: c.vendidoHoy,
      vendidoHoyAnterior: { valor: c.vendidoSemanaPasada, texto: this.textoSemanaPasada } satisfies PeriodoAnterior,
      ventasHoyTexto: `${c.ventasHoy} ${c.ventasHoy === 1 ? 'venta' : 'ventas'} hoy`,
      vendidoMes: c.vendidoMes,
      vendidoMesAnterior: { valor: c.vendidoMesAnterior, texto: MES_PASADO } satisfies PeriodoAnterior,
      ventasMes: c.ventasMes,
      ventasMesAnterior: { valor: c.ventasMesAnterior, texto: MES_PASADO } satisfies PeriodoAnterior,
      ticketMes,
      ticketMesAnterior: { valor: ticketMesAnterior, texto: MES_PASADO } satisfies PeriodoAnterior,
      ticketHoyTexto: `Hoy: $ ${pesos(ticketHoy, this.locale)}`,
    };
  });

  /** Se llama al construir (inject() solo funciona ahí) y dispara la carga del widget. */
  private cargar<U, T>(
    permitido: boolean,
    casoDeUso: ProviderToken<U>,
    llamada: (u: U) => Promise<T>,
    mensajeError: string,
  ) {
    const u = inject(casoDeUso);
    return cargarWidget(permitido, () => llamada(u), mensajeError);
  }
}
