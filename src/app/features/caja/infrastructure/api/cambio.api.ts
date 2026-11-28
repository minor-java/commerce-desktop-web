import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { CambioRepository } from '../../application/ports/cambio.repository';
import { BusquedaDevolucionProducto } from '../../domain/devolucion-producto.model';
import { CambioProductoRequest, CambioProductoResultado, VentaCambio } from '../../domain/cambio-producto.model';
import { extraerMensajeError } from '../../../../shared/utils/http-error.util';

@Injectable()
export class CambioApi implements CambioRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/cambios`;

  async consultarVenta(ventaId: number): Promise<VentaCambio> {
    try {
      return await firstValueFrom(this.http.get<VentaCambio>(`${this.baseUrl}/venta/${ventaId}`));
    } catch (err: unknown) {
      throw new Error(extraerMensajeError(err, 'No se pudo consultar la venta'));
    }
  }

  async buscarPorProducto(texto: string): Promise<BusquedaDevolucionProducto> {
    try {
      return await firstValueFrom(
        this.http.get<BusquedaDevolucionProducto>(`${this.baseUrl}/por-producto`, { params: { texto } })
      );
    } catch (err: unknown) {
      throw new Error(extraerMensajeError(err, 'No se pudo buscar el producto'));
    }
  }

  async registrar(request: CambioProductoRequest): Promise<CambioProductoResultado> {
    try {
      return await firstValueFrom(this.http.post<CambioProductoResultado>(this.baseUrl, request));
    } catch (err: unknown) {
      throw new Error(extraerMensajeError(err, 'No se pudo registrar el cambio'));
    }
  }
}
