import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { VentaHora } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetVentasPorHoraUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(dias: number): Promise<VentaHora[]> {
    return this.repo.getVentasPorHora(dias);
  }
}
