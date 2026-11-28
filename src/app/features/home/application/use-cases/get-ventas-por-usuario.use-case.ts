import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { VentasUsuario } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetVentasPorUsuarioUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<VentasUsuario[]> {
    return this.repo.getVentasPorUsuario();
  }
}
