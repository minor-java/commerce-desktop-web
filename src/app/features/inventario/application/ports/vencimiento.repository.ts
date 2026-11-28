import { DevolucionProveedor, Lote, MotivoRetiro, ProductoLotes, Semaforo, Vencimientos } from '../../domain/vencimiento.model';

export interface VencimientoRepository {
  listar(semaforo: Semaforo | null, texto: string | null): Promise<Vencimientos>;
  lotesDeProducto(productoId: number): Promise<ProductoLotes>;
  cambiarControl(productoId: number, controlaVencimiento: boolean, diasRetiroVencimiento: number | null): Promise<ProductoLotes>;
  /** Sin cantidad corrige el lote; con una cantidad menor separa esas unidades en un lote nuevo. */
  editarLote(loteId: number, fechaVencimiento: string, codigoLote: string | null, cantidad: number | null): Promise<Lote>;
  retirarLote(loteId: number, cantidad: number, motivo: MotivoRetiro): Promise<void>;
  listarDevolucionesProveedor(soloPendientes: boolean): Promise<DevolucionProveedor[]>;
  /** Unidades nuevas del proveedor por una devolución; nunca más de lo pendiente. */
  registrarReposicion(
    devolucionId: number,
    cantidad: number,
    fechaVencimiento: string,
    codigoLote: string | null
  ): Promise<DevolucionProveedor>;
}
