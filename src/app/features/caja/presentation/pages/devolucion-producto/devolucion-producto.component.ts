import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ConsultarCajaUseCase } from '../../../application/use-cases/consultar-caja.use-case';
import { DevolucionPorProductoUseCase } from '../../../application/use-cases/devolucion-por-producto.use-case';
import { NegocioService } from '../../../../../core/negocio/negocio.service';
import { ToastService } from '../../../../../shared/services/toast.service';
import { Caja } from '../../../domain/caja.model';
import { BusquedaDevolucionProducto, VentaProductoDevolucion } from '../../../domain/devolucion-producto.model';

/**
 * Caja > Devolución por producto: el cajero busca el producto (nombre o código de
 * barras) entre las ventas de todas las cajas de los últimos N días, elige la venta
 * y devuelve unidades. La devolución es la misma de Devoluciones por código.
 */
@Component({
  selector: 'app-devolucion-producto',
  imports: [RouterLink, DecimalPipe, DatePipe],
  templateUrl: './devolucion-producto.component.html',
  styleUrl: './devolucion-producto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevolucionProductoComponent implements OnInit {
  private readonly consultarCaja = inject(ConsultarCajaUseCase);
  private readonly useCase = inject(DevolucionPorProductoUseCase);
  private readonly negocio = inject(NegocioService);
  private readonly toast = inject(ToastService);

  readonly verificando = signal(true);
  readonly caja = signal<Caja | null>(null);
  /** null = no se pudo leer la configuración (el backend igual valida). */
  readonly habilitada = signal<boolean | null>(null);
  readonly dias = signal(1);

  readonly texto = signal('');
  readonly buscando = signal(false);
  readonly error = signal<string | null>(null);
  readonly busqueda = signal<BusquedaDevolucionProducto | null>(null);
  private ultimoTexto = '';

  readonly reversandoId = signal<number | null>(null);
  readonly cantidad = signal('');
  readonly enviando = signal(false);

  readonly ventanaTexto = computed(() => {
    const d = this.busqueda()?.dias ?? this.dias();
    return d === 1 ? 'las últimas 24 horas' : `los últimos ${d} días (${d * 24} horas)`;
  });

  readonly seleccionada = computed(() => {
    const id = this.reversandoId();
    return this.busqueda()?.resultados.find(r => r.ventaDetalleId === id) ?? null;
  });

  /** Valida la cantidad contra el tope de la línea elegida; null = válida. */
  readonly errorCantidad = computed(() => {
    const linea = this.seleccionada();
    if (!linea) return null;
    const valor = this.cantidad().trim();
    if (!valor) return 'Ingrese la cantidad';
    const n = Number(valor);
    if (!Number.isFinite(n) || n <= 0) return 'La cantidad debe ser mayor a 0';
    if (linea.comboId && !Number.isInteger(n)) return 'Los combos se devuelven en unidades completas';
    if (Math.round(n * 100) !== n * 100) return 'Máximo 2 decimales';
    if (n > linea.disponible) return `No puede superar ${this.formatoCantidad(linea.disponible)} (disponible)`;
    return null;
  });

  readonly montoDevolver = computed(() => {
    const linea = this.seleccionada();
    const n = Number(this.cantidad());
    return linea && this.errorCantidad() === null ? n * linea.precioUnitario : null;
  });

  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('textoInput');
  private readonly _foco = effect(() => this.inputRef()?.nativeElement.focus());

  ngOnInit(): void {
    void this.cargar();
  }

  private async cargar(): Promise<void> {
    this.verificando.set(true);
    const [caja, params] = await Promise.allSettled([this.consultarCaja.execute(), this.negocio.parametrosVenta()]);
    this.caja.set(caja.status === 'fulfilled' ? caja.value : null);
    if (params.status === 'fulfilled') {
      this.habilitada.set(params.value.devolucionPorProducto);
      this.dias.set(params.value.diasDevolucionProducto);
    }
    this.verificando.set(false);
  }

  actualizarTexto(event: Event): void {
    this.texto.set((event.target as HTMLInputElement).value);
  }

  async buscar(texto = this.texto().trim()): Promise<void> {
    if (texto.length < 2 || this.buscando()) return;
    this.buscando.set(true);
    this.error.set(null);
    this.cancelar();
    try {
      this.busqueda.set(await this.useCase.buscar(texto));
      this.ultimoTexto = texto;
    } catch (e: unknown) {
      this.busqueda.set(null);
      this.error.set(e instanceof Error ? e.message : 'No se pudo buscar el producto');
    } finally {
      this.buscando.set(false);
    }
  }

  limpiar(): void {
    this.texto.set('');
    this.busqueda.set(null);
    this.error.set(null);
    this.cancelar();
    this.inputRef()?.nativeElement.focus();
  }

  iniciar(linea: VentaProductoDevolucion): void {
    this.reversandoId.set(linea.ventaDetalleId);
    this.cantidad.set(linea.disponible >= 1 ? '1' : String(linea.disponible));
  }

  cancelar(): void {
    this.reversandoId.set(null);
    this.cantidad.set('');
  }

  actualizarCantidad(event: Event): void {
    this.cantidad.set((event.target as HTMLInputElement).value);
  }

  async confirmar(linea: VentaProductoDevolucion): Promise<void> {
    const mensaje = this.errorCantidad();
    if (mensaje) {
      this.toast.show(mensaje, 'error');
      return;
    }
    this.enviando.set(true);
    try {
      await this.useCase.devolver(linea.ventaDetalleId, Number(this.cantidad()));
      this.toast.show('Devolución aplicada correctamente', 'success');
      this.cancelar();
      await this.buscar(this.ultimoTexto);
    } catch (e: unknown) {
      this.toast.show(e instanceof Error ? e.message : 'No se pudo procesar la devolución', 'error');
    } finally {
      this.enviando.set(false);
    }
  }

  formatoCantidad(n: number): string {
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }
}
