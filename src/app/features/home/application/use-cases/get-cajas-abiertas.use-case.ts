import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { CajaAbierta } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetCajasAbiertasUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<CajaAbierta[]> {
    return this.repo.getCajasAbiertas();
  }
}
