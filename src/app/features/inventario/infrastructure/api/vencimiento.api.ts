import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { VencimientoRepository } from '../../application/ports/vencimiento.repository';
import { DevolucionProveedor, Lote, MotivoRetiro, ProductoLotes, Semaforo, Vencimientos } from '../../domain/vencimiento.model';

@Injectable()
export class VencimientoApi implements VencimientoRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/lotes`;

  listar(semaforo: Semaforo | null, texto: string | null): Promise<Vencimientos> {
    let params = new HttpParams();
    if (semaforo) params = params.set('semaforo', semaforo);
    if (texto?.trim()) params = params.set('texto', texto.trim());
    return firstValueFrom(this.http.get<Vencimientos>(`${this.baseUrl}/vencimientos`, { params }));
  }

  lotesDeProducto(productoId: number): Promise<ProductoLotes> {
    return firstValueFrom(this.http.get<ProductoLotes>(`${this.baseUrl}/producto/${productoId}`));
  }

  cambiarControl(productoId: number, controlaVencimiento: boolean, diasRetiroVencimiento: number | null): Promise<ProductoLotes> {
    return firstValueFrom(
      this.http.put<ProductoLotes>(`${this.baseUrl}/producto/${productoId}/control`, {
        controlaVencimiento,
        diasRetiroVencimiento,
      })
    );
  }

  editarLote(loteId: number, fechaVencimiento: string, codigoLote: string | null, cantidad: number | null): Promise<Lote> {
    return firstValueFrom(this.http.put<Lote>(`${this.baseUrl}/${loteId}`, { fechaVencimiento, codigoLote, cantidad }));
  }

  async retirarLote(loteId: number, cantidad: number, motivo: MotivoRetiro): Promise<void> {
    await firstValueFrom(this.http.post(`${this.baseUrl}/${loteId}/retirar`, { cantidad, motivo }));
  }

  listarDevolucionesProveedor(soloPendientes: boolean): Promise<DevolucionProveedor[]> {
    const params = new HttpParams().set('pendientes', soloPendientes);
    return firstValueFrom(this.http.get<DevolucionProveedor[]>(`${this.baseUrl}/devoluciones-proveedor`, { params }));
  }

  registrarReposicion(
    devolucionId: number,
    cantidad: number,
    fechaVencimiento: string,
    codigoLote: string | null
  ): Promise<DevolucionProveedor> {
    return firstValueFrom(
      this.http.post<DevolucionProveedor>(`${this.baseUrl}/devoluciones-proveedor/${devolucionId}/reponer`, {
        cantidad,
        fechaVencimiento,
        codigoLote,
      })
    );
  }
}
