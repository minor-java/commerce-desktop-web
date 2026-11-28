import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../../core/auth/auth.service';
import { PERMISOS } from '../../../../../core/auth/permisos';
import { ToastService } from '../../../../../shared/services/toast.service';
import { extraerMensajeError } from '../../../../../shared/utils/http-error.util';
import { fechaVencimientoMaxima, validarFechaVencimiento } from '../../../../../shared/utils/fecha-vencimiento.util';
import { BuscarProductoDialogComponent } from '../../components/buscar-producto-dialog/buscar-producto-dialog.component';
import { ProductoEscaneado } from '../../../domain/compra.model';
import {
  DevolucionProveedor,
  Lote,
  MotivoRetiro,
  ProductoLotes,
  Semaforo,
  SEMAFOROS,
  Vencimientos,
} from '../../../domain/vencimiento.model';
import { ListarVencimientosUseCase } from '../../../application/use-cases/listar-vencimientos.use-case';
import { ConsultarLotesProductoUseCase } from '../../../application/use-cases/consultar-lotes-producto.use-case';
import { CambiarControlVencimientoUseCase } from '../../../application/use-cases/cambiar-control-vencimiento.use-case';
import { EditarLoteUseCase } from '../../../application/use-cases/editar-lote.use-case';
import { RetirarLoteUseCase } from '../../../application/use-cases/retirar-lote.use-case';
import {
  ListarDevolucionesProveedorUseCase,
  RegistrarReposicionUseCase,
} from '../../../application/use-cases/reposicion-proveedor.use-case';

type Vista = 'LOTES' | 'DEVOLUCIONES';

@Component({
  selector: 'app-vencimientos',
  imports: [ReactiveFormsModule, DecimalPipe, DatePipe, RouterLink, BuscarProductoDialogComponent],
  templateUrl: './vencimientos.component.html',
  styleUrl: './vencimientos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VencimientosComponent implements OnInit {
  private readonly listarUseCase = inject(ListarVencimientosUseCase);
  private readonly consultarProductoUseCase = inject(ConsultarLotesProductoUseCase);
  private readonly cambiarControlUseCase = inject(CambiarControlVencimientoUseCase);
  private readonly editarUseCase = inject(EditarLoteUseCase);
  private readonly retirarUseCase = inject(RetirarLoteUseCase);
  private readonly listarDevolucionesUseCase = inject(ListarDevolucionesProveedorUseCase);
  private readonly reponerUseCase = inject(RegistrarReposicionUseCase);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);

  readonly semaforos = SEMAFOROS;
  readonly fechaMaxima = fechaVencimientoMaxima();
  readonly puedeGestionar = this.auth.tienePermiso(PERMISOS.VENCIMIENTO_GESTIONAR);
  readonly puedeConfigurar = this.auth.tienePermiso(PERMISOS.CONFIG_VENTA);

  readonly datos = signal<Vencimientos | null>(null);
  readonly cargando = signal(false);
  readonly filtro = signal<Semaforo | null>(null);
  readonly texto = new FormControl('', { nonNullable: true });
  private busquedaTimer: ReturnType<typeof setTimeout> | null = null;

  readonly totalLotes = computed(() => {
    const c = this.datos()?.conteo;
    return c ? Object.values(c).reduce((a, b) => a + b, 0) : 0;
  });

  // ── Vista: devoluciones al proveedor ──
  readonly vista = signal<Vista>('LOTES');
  readonly devoluciones = signal<DevolucionProveedor[]>([]);
  readonly soloPendientes = signal(true);
  readonly cargandoDev = signal(false);
  /** Para el contador de la pestaña (siempre las pendientes). */
  readonly pendientes = signal<DevolucionProveedor[]>([]);
  readonly totalPendiente = computed(() => this.pendientes().reduce((a, d) => a + d.valorPendiente, 0));

  // ── Modal: registrar reposición ──
  readonly devolucionReponer = signal<DevolucionProveedor | null>(null);
  /** Días de retiro del producto, para avisar si la fecha nueva ya cae en retiro. */
  readonly diasRetiroReponer = signal<number | null>(null);
  readonly repFecha = signal('');
  readonly repForm = new FormGroup({
    cantidad: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    codigo: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
  });
  /** Aviso (no bloquea): la fecha repuesta ya está dentro de los días de retiro. */
  readonly avisoFechaReponer = computed(() => {
    const fecha = this.repFecha();
    const dias = this.diasRetiroReponer();
    if (!fecha || dias === null) return null;
    const limite = new Date(fecha + 'T00:00:00');
    limite.setDate(limite.getDate() - dias - 1);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return limite < hoy
      ? `Esa fecha ya está dentro de los ${dias} días de retiro: estas unidades no se podrán vender.`
      : null;
  });

  // ── Modal: corregir / separar ──
  readonly loteEditar = signal<Lote | null>(null);
  readonly separar = signal(false);
  readonly editForm = new FormGroup({
    fecha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    codigo: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(40)] }),
    separar: new FormControl(false, { nonNullable: true }),
    cantidad: new FormControl<number | null>(null),
  });

  // ── Modal: retirar ──
  readonly loteRetirar = signal<Lote | null>(null);
  readonly retForm = new FormGroup({
    cantidad: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    motivo: new FormControl<MotivoRetiro>('DEVOLUCION_PROVEEDOR', { nonNullable: true }),
  });

  // ── Modal: control por producto ──
  readonly dialogBuscarAbierto = signal(false);
  readonly productoControl = signal<ProductoLotes | null>(null);
  readonly diasPropios = signal(false);
  readonly ctrlForm = new FormGroup({
    activo: new FormControl(false, { nonNullable: true }),
    diasPropios: new FormControl(false, { nonNullable: true }),
    dias: new FormControl<number | null>(null, [Validators.min(0), Validators.max(730)]),
  });

  readonly guardando = signal(false);
  readonly errorModal = signal<string | null>(null);

  constructor() {
    this.editForm.controls.separar.valueChanges.subscribe(v => this.separar.set(v));
    this.ctrlForm.controls.diasPropios.valueChanges.subscribe(v => this.diasPropios.set(v));
    this.repForm.controls.fecha.valueChanges.subscribe(v => this.repFecha.set(v));
  }

  ngOnInit(): void {
    this.cargar();
    this.cargarPendientes();
  }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    try {
      this.datos.set(await this.listarUseCase.execute(this.filtro(), this.texto.value));
    } catch (err) {
      this.toast.show(extraerMensajeError(err, 'Error al cargar los vencimientos'), 'error');
    } finally {
      this.cargando.set(false);
    }
  }

  filtrar(s: Semaforo | null): void {
    this.filtro.set(this.filtro() === s ? null : s);
    this.cargar();
  }

  onTexto(): void {
    if (this.busquedaTimer) clearTimeout(this.busquedaTimer);
    this.busquedaTimer = setTimeout(() => this.cargar(), 300);
  }

  etiqueta(s: Semaforo): string {
    return this.semaforos.find(x => x.valor === s)?.etiqueta ?? s;
  }

  /** Texto corto bajo el estado: cuánto falta o cuánto lleva. */
  detalle(l: Lote): string {
    if (l.semaforo === 'SIN_FECHA') return 'Asigne la fecha';
    if (l.semaforo === 'VENCIDO') return `Venció hace ${this.dias(-(l.diasParaVencer ?? 0))}`;
    const r = l.diasParaRetiro ?? 0;
    if (r <= 0) return `Vence en ${this.dias(l.diasParaVencer ?? 0)}`;
    return `Retiro en ${this.dias(r)}`;
  }

  private dias(n: number): string {
    return n === 1 ? '1 día' : `${n} días`;
  }

  // ── Corregir / separar ──

  abrirEditar(l: Lote): void {
    this.errorModal.set(null);
    this.editForm.reset({ fecha: l.fechaVencimiento ?? '', codigo: l.codigoLote ?? '', separar: false, cantidad: null });
    this.loteEditar.set(l);
  }

  async guardarEditar(): Promise<void> {
    const l = this.loteEditar();
    if (!l) return;
    this.editForm.markAllAsTouched();
    const { fecha, codigo, separar, cantidad } = this.editForm.getRawValue();
    if (!fecha) {
      this.errorModal.set('Ingrese la fecha de vencimiento');
      return;
    }
    const errorFechaEditar = validarFechaVencimiento(fecha, true);
    if (errorFechaEditar) {
      this.errorModal.set(errorFechaEditar);
      return;
    }
    if (this.editForm.controls.codigo.invalid) {
      this.errorModal.set('El número de lote no puede superar 40 caracteres');
      return;
    }
    if (separar && (!cantidad || cantidad <= 0 || cantidad > l.cantidadDisponible)) {
      this.errorModal.set(`La cantidad a separar debe estar entre 1 y ${l.cantidadDisponible}`);
      return;
    }
    this.guardando.set(true);
    try {
      await this.editarUseCase.execute(l.id, fecha, codigo.trim() || null, separar ? cantidad : null);
      this.toast.show(separar ? 'Unidades separadas en un lote nuevo' : 'Lote actualizado', 'success');
      this.loteEditar.set(null);
      await this.recargarTodo();
    } catch (err) {
      this.errorModal.set(extraerMensajeError(err, 'No se pudo guardar el lote'));
    } finally {
      this.guardando.set(false);
    }
  }

  // ── Retirar ──

  abrirRetirar(l: Lote): void {
    this.errorModal.set(null);
    this.retForm.reset({ cantidad: l.cantidadDisponible, motivo: 'DEVOLUCION_PROVEEDOR' });
    this.loteRetirar.set(l);
  }

  async guardarRetirar(): Promise<void> {
    const l = this.loteRetirar();
    if (!l) return;
    const { cantidad, motivo } = this.retForm.getRawValue();
    if (!cantidad || cantidad <= 0 || cantidad > l.cantidadDisponible) {
      this.errorModal.set(`La cantidad debe estar entre 1 y ${l.cantidadDisponible}`);
      return;
    }
    this.guardando.set(true);
    try {
      await this.retirarUseCase.execute(l.id, cantidad, motivo);
      this.toast.show(
        motivo === 'DEVOLUCION_PROVEEDOR' ? 'Devolución al proveedor registrada' : 'Baja por vencimiento registrada',
        'success'
      );
      this.loteRetirar.set(null);
      await this.recargarTodo();
      if (motivo === 'DEVOLUCION_PROVEEDOR') await this.cargarPendientes();
    } catch (err) {
      this.errorModal.set(extraerMensajeError(err, 'No se pudo retirar el lote'));
    } finally {
      this.guardando.set(false);
    }
  }

  // ── Devoluciones al proveedor / reposición ──

  verVista(v: Vista): void {
    if (this.vista() === v) return;
    this.vista.set(v);
    if (v === 'DEVOLUCIONES') this.cargarDevoluciones();
    else this.cargar();
  }

  verPendientes(solo: boolean): void {
    if (this.soloPendientes() === solo) return;
    this.soloPendientes.set(solo);
    this.cargarDevoluciones();
  }

  async cargarDevoluciones(): Promise<void> {
    this.cargandoDev.set(true);
    try {
      const lista = await this.listarDevolucionesUseCase.execute(this.soloPendientes());
      this.devoluciones.set(lista);
      if (this.soloPendientes()) this.pendientes.set(lista);
    } catch (err) {
      this.toast.show(extraerMensajeError(err, 'Error al cargar las devoluciones al proveedor'), 'error');
    } finally {
      this.cargandoDev.set(false);
    }
  }

  private async cargarPendientes(): Promise<void> {
    try {
      this.pendientes.set(await this.listarDevolucionesUseCase.execute(true));
    } catch {
      // Solo alimenta el contador de la pestaña.
    }
  }

  async abrirReponer(d: DevolucionProveedor): Promise<void> {
    this.errorModal.set(null);
    this.diasRetiroReponer.set(null);
    this.repForm.reset({ cantidad: d.pendiente, fecha: '', codigo: '' });
    this.devolucionReponer.set(d);
    try {
      const p = await this.consultarProductoUseCase.execute(d.productoId);
      this.diasRetiroReponer.set(p.diasRetiroEfectivo);
    } catch {
      // Sin los días no se muestra el aviso; el backend valida igual.
    }
  }

  async guardarReponer(): Promise<void> {
    const d = this.devolucionReponer();
    if (!d) return;
    const { cantidad, fecha, codigo } = this.repForm.getRawValue();
    if (!cantidad || cantidad <= 0) {
      this.errorModal.set('Ingrese la cantidad que entregó el proveedor');
      return;
    }
    if (cantidad > d.pendiente) {
      this.errorModal.set(`No se puede reponer más de lo devuelto: quedan ${d.pendiente} pendientes`);
      return;
    }
    if (!fecha) {
      this.errorModal.set('Ingrese la fecha de vencimiento de las unidades nuevas');
      return;
    }
    const errorFechaReponer = validarFechaVencimiento(fecha, true);
    if (errorFechaReponer) {
      this.errorModal.set(errorFechaReponer);
      return;
    }
    if (this.repForm.controls.codigo.invalid) {
      this.errorModal.set('El número de lote no puede superar 40 caracteres');
      return;
    }
    this.guardando.set(true);
    try {
      const r = await this.reponerUseCase.execute(d.movimientoId, cantidad, fecha, codigo.trim() || null);
      this.toast.show(
        r.pendiente > 0 ? `Reposición registrada: quedan ${r.pendiente} pendientes` : 'Devolución repuesta por completo',
        'success'
      );
      this.devolucionReponer.set(null);
      await Promise.all([this.cargarDevoluciones(), this.soloPendientes() ? Promise.resolve() : this.cargarPendientes()]);
    } catch (err) {
      this.errorModal.set(extraerMensajeError(err, 'No se pudo registrar la reposición'));
    } finally {
      this.guardando.set(false);
    }
  }

  // ── Control por producto ──

  onProductoSeleccionado(p: ProductoEscaneado): void {
    this.dialogBuscarAbierto.set(false);
    this.abrirControl(p.productoId);
  }

  async abrirControl(productoId: number): Promise<void> {
    this.errorModal.set(null);
    try {
      this.setControl(await this.consultarProductoUseCase.execute(productoId));
    } catch (err) {
      this.toast.show(extraerMensajeError(err, 'No se pudo consultar el producto'), 'error');
    }
  }

  private setControl(p: ProductoLotes): void {
    this.ctrlForm.reset({
      activo: p.controlaVencimiento,
      diasPropios: p.diasRetiroVencimiento !== null,
      dias: p.diasRetiroVencimiento ?? this.datos()?.diasRetiroGeneral ?? 90,
    });
    this.productoControl.set(p);
  }

  async guardarControl(): Promise<void> {
    const p = this.productoControl();
    if (!p) return;
    const { activo, diasPropios, dias } = this.ctrlForm.getRawValue();
    if (diasPropios && (dias === null || this.ctrlForm.controls.dias.invalid)) {
      this.errorModal.set('Los días de retiro deben estar entre 0 y 730');
      return;
    }
    this.guardando.set(true);
    try {
      const r = await this.cambiarControlUseCase.execute(p.productoId, activo, diasPropios ? dias : null);
      this.toast.show('Control de vencimiento actualizado', 'success');
      this.setControl(r);
      this.errorModal.set(null);
      await this.cargar();
    } catch (err) {
      this.errorModal.set(extraerMensajeError(err, 'No se pudo guardar'));
    } finally {
      this.guardando.set(false);
    }
  }

  cerrarModales(): void {
    if (this.guardando()) return;
    this.loteEditar.set(null);
    this.loteRetirar.set(null);
    this.productoControl.set(null);
    this.devolucionReponer.set(null);
    this.errorModal.set(null);
  }

  /** Tras cambiar un lote: la tabla y, si está abierto, el detalle del producto. */
  private async recargarTodo(): Promise<void> {
    await this.cargar();
    const p = this.productoControl();
    if (p) this.setControl(await this.consultarProductoUseCase.execute(p.productoId));
  }
}
