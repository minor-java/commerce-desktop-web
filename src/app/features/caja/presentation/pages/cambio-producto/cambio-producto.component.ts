import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ConsultarCajaUseCase } from '../../../application/use-cases/consultar-caja.use-case';
import { BuscarProductoStockUseCase } from '../../../application/use-cases/buscar-producto-stock.use-case';
import { CambioProductoUseCase } from '../../../application/use-cases/cambio-producto.use-case';
import { BuscarProductoDialogComponent } from '../../components/buscar-producto-dialog/buscar-producto-dialog.component';
import { NegocioService } from '../../../../../core/negocio/negocio.service';
import { AuthService } from '../../../../../core/auth/auth.service';
import { PERMISOS } from '../../../../../core/auth/permisos';
import {
  PARAMETROS_VENTA_POR_DEFECTO,
  ParametrosVenta,
  redondearTotal,
} from '../../../../../core/negocio/negocio.model';
import { ToastService } from '../../../../../shared/services/toast.service';
import { PrintService } from '../../../../../shared/services/print.service';
import { Caja } from '../../../domain/caja.model';
import { ItemVenta, ProductoStock } from '../../../domain/venta.model';
import { BusquedaDevolucionProducto, VentaProductoDevolucion } from '../../../domain/devolucion-producto.model';
import { MetodoPagoCambio, VentaCambio } from '../../../domain/cambio-producto.model';

type ModoBusqueda = 'CODIGO' | 'PRODUCTO';

const METODOS_PAGO: { metodo: MetodoPagoCambio; etiqueta: string; permiso: string }[] = [
  { metodo: 'EFECTIVO', etiqueta: 'Efectivo', permiso: PERMISOS.VENTA_PAGO_EFECTIVO },
  { metodo: 'TRANSFERENCIA', etiqueta: 'Transferencia', permiso: PERMISOS.VENTA_PAGO_TRANSFERENCIA },
];

/**
 * Caja > Cambio de producto: el cliente devuelve productos de una venta y se lleva otros.
 * Si lo nuevo vale menos, la diferencia se le entrega en efectivo desde la caja; si vale
 * más, el cliente la paga. El backend lo registra como una devolución más una venta, en
 * una sola operación.
 */
@Component({
  selector: 'app-cambio-producto',
  imports: [RouterLink, DecimalPipe, DatePipe, BuscarProductoDialogComponent],
  templateUrl: './cambio-producto.component.html',
  styleUrl: './cambio-producto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CambioProductoComponent implements OnInit {
  private readonly consultarCaja = inject(ConsultarCajaUseCase);
  private readonly buscarProducto = inject(BuscarProductoStockUseCase);
  private readonly useCase = inject(CambioProductoUseCase);
  private readonly negocio = inject(NegocioService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly printService = inject(PrintService);

  readonly verificando = signal(true);
  readonly caja = signal<Caja | null>(null);
  readonly parametros = signal<ParametrosVenta>(PARAMETROS_VENTA_POR_DEFECTO);
  /** null = no se pudo leer la configuración (el backend igual valida). */
  readonly habilitado = signal<boolean | null>(null);

  // ── Paso 1: venta original ──
  readonly modo = signal<ModoBusqueda>('CODIGO');
  readonly codigo = signal('');
  readonly texto = signal('');
  readonly buscandoVenta = signal(false);
  readonly errorVenta = signal<string | null>(null);
  readonly busqueda = signal<BusquedaDevolucionProducto | null>(null);
  readonly venta = signal<VentaCambio | null>(null);
  /** ventaDetalleId -> cantidad a devolver (texto del input). */
  readonly devolver = signal<Partial<Record<number, string>>>({});

  // ── Paso 2: lo que se lleva ──
  readonly items = signal<ItemVenta[]>([]);
  readonly buscandoProducto = signal(false);
  readonly dialogAbierto = signal(false);

  // ── Paso 3: diferencia ──
  readonly metodoPago = signal<MetodoPagoCambio | null>(null);
  readonly registrando = signal(false);

  private readonly codigoRef = viewChild<ElementRef<HTMLInputElement>>('codigoInput');
  private readonly textoRef = viewChild<ElementRef<HTMLInputElement>>('textoInput');
  private readonly productoRef = viewChild<ElementRef<HTMLInputElement>>('productoInput');

  constructor() {
    // Foco en el buscador de la venta mientras no se haya elegido una.
    effect(() => {
      if (this.venta()) return;
      const el = this.modo() === 'CODIGO' ? this.codigoRef() : this.textoRef();
      el?.nativeElement.focus();
    });
  }

  readonly metodosHabilitados = computed(() => {
    const p = this.parametros();
    return METODOS_PAGO.filter(
      m =>
        this.auth.permisos().has(m.permiso) &&
        (m.metodo === 'EFECTIVO' ? p.pagoEfectivo : p.pagoTransferencia)
    );
  });

  readonly ventanaTexto = computed(() => {
    const d = this.busqueda()?.dias ?? this.parametros().diasDevolucionProducto;
    return d === 1 ? 'las últimas 24 horas' : `los últimos ${d} días`;
  });

  /** Errores por línea devuelta (null = válida o vacía). */
  readonly erroresDevolucion = computed(() => {
    const errores: Record<number, string> = {};
    const v = this.venta();
    if (!v) return errores;
    const valores = this.devolver();
    for (const linea of v.lineas) {
      const raw = (valores[linea.ventaDetalleId] ?? '').trim();
      if (!raw) continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) errores[linea.ventaDetalleId] = 'Cantidad no válida';
      else if (linea.comboId && !Number.isInteger(n)) errores[linea.ventaDetalleId] = 'Combos en unidades completas';
      else if (Math.round(n * 100) !== n * 100) errores[linea.ventaDetalleId] = 'Máximo 2 decimales';
      else if (n > linea.disponible) errores[linea.ventaDetalleId] = `Máximo ${this.formatoCantidad(linea.disponible)}`;
    }
    return errores;
  });

  readonly hayErroresDevolucion = computed(() => Object.keys(this.erroresDevolucion()).length > 0);

  /** Líneas con cantidad > 0 válidas. */
  readonly devueltas = computed(() => {
    const v = this.venta();
    if (!v) return [];
    const valores = this.devolver();
    const errores = this.erroresDevolucion();
    return v.lineas
      .filter(l => !errores[l.ventaDetalleId])
      .map(l => ({ linea: l, cantidad: Number((valores[l.ventaDetalleId] ?? '').trim() || 0) }))
      .filter(d => d.cantidad > 0);
  });

  readonly idsDevueltos = computed(() => new Set(this.devueltas().map(d => d.linea.ventaDetalleId)));

  /** Lo que se le reconoce al cliente: igual que el egreso de una devolución. */
  readonly valorDevuelto = computed(() =>
    this.devueltas().reduce((s, d) => s + Math.round(d.cantidad * d.linea.precioUnitario * 100) / 100, 0)
  );

  readonly sumaNuevos = computed(() =>
    this.items().reduce((s, i) => s + i.precioVenta * i.cantidad, 0)
  );

  /** Total de lo nuevo con el redondeo del negocio (igual que el backend). */
  readonly valorNuevo = computed(() => redondearTotal(this.sumaNuevos(), this.parametros().redondeoTotal));

  /** > 0 el cliente paga; < 0 se le entrega en efectivo. */
  readonly diferencia = computed(() => this.valorNuevo() - this.valorDevuelto());

  readonly puedeRegistrar = computed(
    () =>
      !this.registrando() &&
      this.devueltas().length > 0 &&
      !this.hayErroresDevolucion() &&
      this.items().length > 0 &&
      (this.diferencia() <= 0 || this.metodoPago() !== null)
  );

  ngOnInit(): void {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    this.verificando.set(true);
    const [caja, params] = await Promise.allSettled([this.consultarCaja.execute(), this.negocio.parametrosVenta()]);
    this.caja.set(caja.status === 'fulfilled' ? caja.value : null);
    if (params.status === 'fulfilled') {
      this.parametros.set(params.value);
      this.habilitado.set(params.value.cambioProducto);
    }
    this.metodoPago.set(this.metodosHabilitados()[0]?.metodo ?? null);
    this.verificando.set(false);
  }

  // ── Paso 1 ──

  cambiarModo(modo: ModoBusqueda): void {
    this.modo.set(modo);
    this.errorVenta.set(null);
    this.busqueda.set(null);
  }

  actualizarCodigo(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value === '' || /^\d+$/.test(input.value)) {
      this.codigo.set(input.value);
    } else {
      input.value = this.codigo();
    }
  }

  actualizarTexto(event: Event): void {
    this.texto.set((event.target as HTMLInputElement).value);
  }

  async buscarPorCodigo(): Promise<void> {
    const id = parseInt(this.codigo().trim(), 10);
    if (isNaN(id)) return;
    await this.cargarVenta(id);
  }

  async buscarPorProducto(): Promise<void> {
    const texto = this.texto().trim();
    if (texto.length < 2 || this.buscandoVenta()) return;
    this.buscandoVenta.set(true);
    this.errorVenta.set(null);
    try {
      this.busqueda.set(await this.useCase.buscarPorProducto(texto));
    } catch (e: unknown) {
      this.busqueda.set(null);
      this.errorVenta.set(e instanceof Error ? e.message : 'No se pudo buscar el producto');
    } finally {
      this.buscandoVenta.set(false);
    }
  }

  /** Desde la búsqueda por producto: abre la venta con esa línea marcada en 1. */
  async elegirLinea(r: VentaProductoDevolucion): Promise<void> {
    await this.cargarVenta(r.ventaId, r.ventaDetalleId);
  }

  private async cargarVenta(ventaId: number, preseleccion?: number): Promise<void> {
    if (this.buscandoVenta()) return;
    this.buscandoVenta.set(true);
    this.errorVenta.set(null);
    try {
      const v = await this.useCase.consultarVenta(ventaId);
      this.venta.set(v);
      const inicial: Partial<Record<number, string>> = {};
      const linea = v.lineas.find(l => l.ventaDetalleId === preseleccion);
      if (linea && linea.disponible > 0) {
        inicial[linea.ventaDetalleId] = linea.disponible >= 1 ? '1' : String(linea.disponible);
      } else if (v.lineas.filter(l => l.disponible > 0).length === 1) {
        const unica = v.lineas.find(l => l.disponible > 0)!;
        inicial[unica.ventaDetalleId] = unica.disponible >= 1 ? '1' : String(unica.disponible);
      }
      this.devolver.set(inicial);
      if (v.lineas.every(l => l.disponible <= 0)) {
        this.errorVenta.set('Todos los productos de esta venta ya fueron devueltos.');
      }
      setTimeout(() => this.productoRef()?.nativeElement.focus(), 50);
    } catch (e: unknown) {
      this.venta.set(null);
      this.errorVenta.set(e instanceof Error ? e.message : 'No se pudo consultar la venta');
    } finally {
      this.buscandoVenta.set(false);
    }
  }

  actualizarDevolver(linea: VentaProductoDevolucion, event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.devolver.update(d => ({ ...d, [linea.ventaDetalleId]: valor }));
  }

  cambiarVenta(): void {
    this.venta.set(null);
    this.devolver.set({});
    this.errorVenta.set(null);
  }

  // ── Paso 2 ──

  /** Tope de lo nuevo: stock + lo que vuelve al inventario del mismo producto en este cambio. */
  private maxCantidad(item: { productoId?: number; comboId?: number; stock: number }): number {
    if (item.comboId) return item.stock;
    if (this.parametros().venderSinStock) return Number.MAX_SAFE_INTEGER;
    const vuelve = this.devueltas()
      .filter(d => !d.linea.comboId && d.linea.productoId === item.productoId)
      .reduce((s, d) => s + d.cantidad, 0);
    return item.stock + vuelve;
  }

  async escanear(): Promise<void> {
    const input = this.productoRef()?.nativeElement;
    const codigo = (input?.value ?? '').trim();
    if (!codigo || this.buscandoProducto()) return;
    this.buscandoProducto.set(true);
    try {
      this.agregar(await this.buscarProducto.execute(codigo));
    } catch (e: unknown) {
      this.toast.show(e instanceof Error ? e.message : 'Error al consultar el producto', 'error');
    } finally {
      this.buscandoProducto.set(false);
      if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 50);
      }
    }
  }

  abrirDialog(): void {
    this.dialogAbierto.set(true);
  }

  cerrarDialog(): void {
    this.dialogAbierto.set(false);
    setTimeout(() => this.productoRef()?.nativeElement.focus(), 50);
  }

  onProductoDialog(producto: ProductoStock): void {
    this.dialogAbierto.set(false);
    this.agregar(producto);
    setTimeout(() => this.productoRef()?.nativeElement.focus(), 50);
  }

  private agregar(producto: ProductoStock): void {
    if (!(typeof producto.precioVenta === 'number' && producto.precioVenta > 0)) {
      this.toast.show(`"${producto.nombreCompleto}" no tiene precio de venta asignado`, 'error');
      return;
    }
    const idx = producto.comboId
      ? this.items().findIndex(i => i.comboId === producto.comboId)
      : this.items().findIndex(i => i.productoId === producto.productoId);
    const actual = idx >= 0 ? this.items()[idx].cantidad : 0;
    if (actual + 1 > this.maxCantidad(producto)) {
      this.toast.show(`"${producto.nombreCompleto}" no tiene stock disponible`, 'error');
      return;
    }
    if (idx >= 0) {
      this.items.update(list => list.map((it, i) => (i === idx ? { ...it, cantidad: it.cantidad + 1 } : it)));
    } else {
      this.items.update(list => [
        ...list,
        {
          productoId: producto.comboId ? undefined : producto.productoId,
          comboId: producto.comboId ?? undefined,
          nombreCompleto: producto.nombreCompleto,
          precioVenta: producto.precioVenta,
          stock: producto.stock,
          cantidad: 1,
        },
      ]);
    }
  }

  cambiarCantidad(index: number, delta: number): void {
    const item = this.items()[index];
    const nueva = item.cantidad + delta;
    if (nueva < 1) return;
    if (nueva > this.maxCantidad(item)) {
      this.toast.show(`Stock máximo alcanzado para "${item.nombreCompleto}"`, 'error');
      return;
    }
    this.items.update(list => list.map((it, i) => (i === index ? { ...it, cantidad: nueva } : it)));
  }

  quitar(index: number): void {
    this.items.update(list => list.filter((_, i) => i !== index));
  }

  // ── Paso 3 ──

  elegirMetodo(metodo: MetodoPagoCambio): void {
    this.metodoPago.set(metodo);
  }

  async registrar(): Promise<void> {
    if (!this.puedeRegistrar()) return;
    const diferencia = this.diferencia();
    this.registrando.set(true);
    try {
      const r = await this.useCase.registrar({
        devoluciones: this.devueltas().map(d => ({ ventaDetalleId: d.linea.ventaDetalleId, cantidad: d.cantidad })),
        productos: this.items().map(i => ({
          ...(i.comboId ? { comboId: i.comboId } : { productoId: i.productoId }),
          cantidad: i.cantidad,
        })),
        ...(diferencia > 0 && this.metodoPago() ? { metodoPagoDiferencia: this.metodoPago()! } : {}),
      });

      const monto = Math.abs(r.diferencia).toLocaleString('es-CO', { maximumFractionDigits: 2 });
      const mensaje =
        r.diferencia < 0
          ? `Cambio registrado. Entregue $ ${monto} en efectivo al cliente.`
          : r.diferencia > 0
            ? `Cambio registrado. El cliente pagó $ ${monto}.`
            : 'Cambio registrado sin diferencia.';
      this.toast.show(mensaje, 'success', 10000);

      if (r.ticket?.length) {
        this.printService.imprimirTicket(r.ticket).catch(() => {
          this.toast.show('No se pudo conectar con la impresora.', 'error');
        });
      }
      this.reiniciar();
    } catch (e: unknown) {
      this.toast.show(e instanceof Error ? e.message : 'No se pudo registrar el cambio', 'error', 10000);
    } finally {
      this.registrando.set(false);
    }
  }

  private reiniciar(): void {
    this.venta.set(null);
    this.devolver.set({});
    this.items.set([]);
    this.codigo.set('');
    this.texto.set('');
    this.busqueda.set(null);
    this.errorVenta.set(null);
    this.metodoPago.set(this.metodosHabilitados()[0]?.metodo ?? null);
  }

  formatoCantidad(n: number): string {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }
}
