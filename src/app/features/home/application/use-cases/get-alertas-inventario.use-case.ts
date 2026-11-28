import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { AlertasInventario } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetAlertasInventarioUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<AlertasInventario> {
    return this.repo.getAlertasInventario();
  }
}
