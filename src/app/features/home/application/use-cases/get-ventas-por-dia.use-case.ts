import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { VentaDia } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetVentasPorDiaUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(dias: number): Promise<VentaDia[]> {
    return this.repo.getVentasPorDia(dias);
  }
}
