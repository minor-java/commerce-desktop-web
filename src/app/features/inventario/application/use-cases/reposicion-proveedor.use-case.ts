import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { DevolucionProveedor } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class ListarDevolucionesProveedorUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(soloPendientes: boolean): Promise<DevolucionProveedor[]> {
    return this.repo.listarDevolucionesProveedor(soloPendientes);
  }
}

@Injectable({ providedIn: 'root' })
export class RegistrarReposicionUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(
    devolucionId: number,
    cantidad: number,
    fechaVencimiento: string,
    codigoLote: string | null
  ): Promise<DevolucionProveedor> {
    return this.repo.registrarReposicion(devolucionId, cantidad, fechaVencimiento, codigoLote);
  }
}
