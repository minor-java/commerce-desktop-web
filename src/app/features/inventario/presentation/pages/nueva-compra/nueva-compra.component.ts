import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { DetalleNuevaCompra, ProductoEscaneado } from '../../../domain/compra.model';
import { ConsultarProductoPorCodigoUseCase } from '../../../application/use-cases/consultar-producto-por-codigo.use-case';
import { GuardarCompraUseCase } from '../../../application/use-cases/guardar-compra.use-case';
import { BuscarProductoDialogComponent } from '../../components/buscar-producto-dialog/buscar-producto-dialog.component';
import { ConsultarLotesProductoUseCase } from '../../../application/use-cases/consultar-lotes-producto.use-case';
import { ProductoLotes } from '../../../domain/vencimiento.model';
import { extraerMensajeError } from '../../../../../shared/utils/http-error.util';
import {
  fechaIsoLocal,
  fechaVencimientoMaxima,
  validarFechaVencimiento,
} from '../../../../../shared/utils/fecha-vencimiento.util';

@Component({
  selector: 'app-nueva-compra',
  imports: [ReactiveFormsModule, DecimalPipe, DatePipe, BuscarProductoDialogComponent],
  templateUrl: './nueva-compra.component.html',
  styleUrl: './nueva-compra.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NuevaCompraComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly consultarProducto = inject(ConsultarProductoPorCodigoUseCase);
  private readonly guardarCompraUseCase = inject(GuardarCompraUseCase);
  private readonly consultarLotes = inject(ConsultarLotesProductoUseCase);

  private readonly productoInputEl = viewChild.required<ElementRef<HTMLInputElement>>('productoInput');
  private readonly cantidadInputEl = viewChild<ElementRef<HTMLInputElement>>('cantidadInput');
  private readonly costoUnitarioInputEl = viewChild<ElementRef<HTMLInputElement>>('costoUnitarioInput');
  private readonly agregarBtnEl = viewChild<ElementRef<HTMLButtonElement>>('agregarBtn');

  readonly headerForm = this.fb.group({
    proveedor: [''],
    observacion: [''],
  });

  readonly detalleForm = this.fb.group({
    cantidad: [null as number | null, [Validators.required, Validators.min(0.001)]],
    costoUnitario: [null as number | null, [Validators.required, Validators.min(0.001)]],
    fechaVencimiento: [''],
    codigoLote: ['', [Validators.maxLength(40)]],
  });

  /** Fecha minima del vencimiento (hoy), yyyy-MM-dd en hora local. */
  readonly hoy = fechaIsoLocal(new Date());
  readonly fechaMaxima = fechaVencimientoMaxima();

  /** Lotes y control de vencimiento del producto del modal (null si no se pudo consultar). */
  readonly lotesProducto = signal<ProductoLotes | null>(null);
  readonly fechaIngresada = signal('');
  readonly errorFecha = signal<string | null>(null);
  readonly requiereFecha = computed(() => this.lotesProducto()?.controlaVencimiento ?? false);
  /** Aviso si la fecha ingresada ya cae dentro de los dias de retiro (o entra pronto). */
  readonly avisoRetiro = computed(() => {
    const fecha = this.fechaIngresada();
    const info = this.lotesProducto();
    if (!fecha || !info) return null;
    const limite = new Date(`${fecha}T00:00:00`);
    limite.setDate(limite.getDate() - info.diasRetiroEfectivo);
    const hoy = new Date(`${this.hoy}T00:00:00`);
    const dias = Math.round((limite.getTime() - hoy.getTime()) / 86400000);
    if (dias <= 0) {
      return `Este lote ya está dentro de los ${info.diasRetiroEfectivo} días de retiro: no se podrá vender, solo devolver.`;
    }
    return dias <= 30 ? `Entra a periodo de retiro en ${dias} día(s).` : null;
  });

  readonly productoActual = signal<ProductoEscaneado | null>(null);
  readonly detalles = signal<DetalleNuevaCompra[]>([]);
  readonly errorEscaneo = signal<string | null>(null);
  readonly infoEscaneo = signal<string | null>(null);
  readonly buscandoProducto = signal(false);
  readonly guardando = signal(false);
  readonly errorGuardar = signal<string | null>(null);

  readonly dialogBuscarAbierto = signal(false);
  readonly modalProductoAbierto = signal(false);
  readonly modalGuardarAbierto = signal(false);
  readonly modalCancelarAbierto = signal(false);
  readonly costoUnitarioDisplay = signal('');

  readonly totalCosto = computed(() =>
    this.detalles().reduce((acc, d) => acc + d.cantidad * d.costoUnitario, 0)
  );

  private uid = 0;

  ngAfterViewInit(): void {
    this.productoInputEl().nativeElement.focus();
  }

  async onCodigoEscaneado(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const codigo = input.value.trim();
    input.value = '';

    if (!codigo) return;

    this.errorEscaneo.set(null);
    this.infoEscaneo.set(null);
    this.buscandoProducto.set(true);

    try {
      const producto = await this.consultarProducto.execute(codigo);

      await this.abrirModalProducto(producto);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al consultar el producto';
      this.errorEscaneo.set(msg);
    } finally {
      this.buscandoProducto.set(false);
      if (!this.modalProductoAbierto()) {
        setTimeout(() => this.productoInputEl().nativeElement.focus(), 50);
      }
    }
  }

  limpiarMensajesEscaneo(): void {
    this.errorEscaneo.set(null);
    this.infoEscaneo.set(null);
  }

  abrirDialogBuscar(): void {
    this.dialogBuscarAbierto.set(true);
  }

  cerrarDialogBuscar(): void {
    this.dialogBuscarAbierto.set(false);
    setTimeout(() => this.productoInputEl().nativeElement.focus(), 50);
  }

  onProductoSeleccionadoDesdeDialog(producto: ProductoEscaneado): void {
    this.cerrarDialogBuscar();

    this.errorEscaneo.set(null);
    this.infoEscaneo.set(null);
    void this.abrirModalProducto(producto);
  }

  /**
   * Un producto se agrega una vez, salvo que lleve fecha de vencimiento: entonces
   * puede repetirse con otra fecha (cada linea es un lote).
   */
  private async abrirModalProducto(producto: ProductoEscaneado): Promise<void> {
    let info: ProductoLotes | null = null;
    try {
      info = await this.consultarLotes.execute(producto.productoId);
    } catch {
      info = null; // sin conexion: el backend valida igual al guardar
    }

    const lineas = this.detalles().filter(d => d.productoId === producto.productoId);
    const conFecha = lineas.length > 0 && lineas.every(d => d.fechaVencimiento);
    if (lineas.length > 0 && !conFecha) {
      this.infoEscaneo.set(`"${producto.nombreCompleto}" ya está en el listado y no puede agregarse de nuevo.`);
      return;
    }

    this.lotesProducto.set(info);
    this.productoActual.set(producto);
    this.detalleForm.reset({ cantidad: null, costoUnitario: null, fechaVencimiento: '', codigoLote: '' });
    this.fechaIngresada.set('');
    this.errorFecha.set(null);
    this.costoUnitarioDisplay.set('');
    if (conFecha) {
      this.infoEscaneo.set(
        `"${producto.nombreCompleto}" ya está en el listado: agréguelo de nuevo solo si es otro lote con otra fecha.`
      );
    }
    this.modalProductoAbierto.set(true);
    setTimeout(() => this.cantidadInputEl()?.nativeElement.focus(), 50);
  }

  onFechaVencimiento(event: Event): void {
    this.fechaIngresada.set((event.target as HTMLInputElement).value);
    this.errorFecha.set(null);
  }

  actualizarCostoUnitario(event: Event): void {
    const input = event.target as HTMLInputElement;
    const raw = input.value.replace(/\D/g, '');
    const formatted = raw === '' ? '' : Number(raw).toLocaleString('es-CO');
    this.costoUnitarioDisplay.set(formatted);
    input.value = formatted;
    this.detalleForm.controls.costoUnitario.setValue(raw === '' ? null : Number(raw));
  }

  onCantidadKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.costoUnitarioInputEl()?.nativeElement.focus();
    }
  }

  onCostoUnitarioKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.agregarBtnEl()?.nativeElement.focus();
    }
  }

  cerrarModalProducto(): void {
    this.modalProductoAbierto.set(false);
    this.productoActual.set(null);
    this.lotesProducto.set(null);
    this.detalleForm.reset();
    this.costoUnitarioDisplay.set('');
    setTimeout(() => this.productoInputEl().nativeElement.focus(), 50);
  }

  agregarDetalle(): void {
    this.detalleForm.markAllAsTouched();
    if (this.detalleForm.invalid || !this.productoActual()) return;

    const producto = this.productoActual()!;
    const { cantidad, costoUnitario } = this.detalleForm.value;
    const fecha = this.detalleForm.value.fechaVencimiento || null;
    const codigoLote = this.detalleForm.value.codigoLote?.trim() || null;
    if (!fecha && this.requiereFecha()) {
      this.errorFecha.set('Este producto controla vencimiento: ingrese la fecha.');
      return;
    }
    const errorFecha = fecha ? validarFechaVencimiento(fecha) : null;
    if (errorFecha) {
      this.errorFecha.set(errorFecha);
      return;
    }
    if (fecha && this.detalles().some(d => d.productoId === producto.productoId && d.fechaVencimiento === fecha)) {
      this.errorFecha.set('Ya hay una línea de este producto con esa fecha: elimínela y agréguela con el total.');
      return;
    }

    this.detalles.update(d => [
      ...d,
      {
        uid: ++this.uid,
        productoId: producto.productoId,
        nombreCompleto: producto.nombreCompleto,
        precioVenta: producto.precioVenta,
        cantidad: cantidad!,
        costoUnitario: costoUnitario!,
        fechaVencimiento: fecha,
        codigoLote,
      },
    ]);
    this.infoEscaneo.set(null);

    this.cerrarModalProducto();
  }

  eliminarDetalle(uid: number): void {
    this.detalles.update(d => d.filter(det => det.uid !== uid));
  }

  abrirConfirmarGuardar(): void {
    if (this.detalles().length === 0) {
      this.errorGuardar.set('Debe agregar al menos un producto al detalle de la compra.');
      return;
    }
    this.errorGuardar.set(null);
    this.modalGuardarAbierto.set(true);
  }

  async confirmarGuardar(): Promise<void> {
    this.modalGuardarAbierto.set(false);
    this.guardando.set(true);
    this.errorGuardar.set(null);

    const { proveedor, observacion } = this.headerForm.value;

    try {
      await this.guardarCompraUseCase.execute({
        ...(proveedor?.trim() ? { proveedor: proveedor.trim() } : {}),
        ...(observacion?.trim() ? { observacion: observacion.trim() } : {}),
        detalles: this.detalles().map(d => ({
          productoId: d.productoId,
          cantidad: d.cantidad,
          costoUnitario: d.costoUnitario,
          ...(d.fechaVencimiento ? { fechaVencimiento: d.fechaVencimiento } : {}),
          ...(d.codigoLote ? { codigoLote: d.codigoLote } : {}),
        })),
      });
      this.router.navigate(['/inventario/compra']);
    } catch (err) {
      this.errorGuardar.set(extraerMensajeError(err, 'Error al guardar la compra. Verifique la conexión con el servidor.'));
    } finally {
      this.guardando.set(false);
    }
  }

  abrirConfirmarCancelar(): void {
    this.modalCancelarAbierto.set(true);
  }

  confirmarCancelar(): void {
    this.modalCancelarAbierto.set(false);
    this.headerForm.reset();
    this.detalles.set([]);
    this.errorEscaneo.set(null);
    this.infoEscaneo.set(null);
    this.errorGuardar.set(null);
    setTimeout(() => this.productoInputEl().nativeElement.focus(), 50);
  }
}
