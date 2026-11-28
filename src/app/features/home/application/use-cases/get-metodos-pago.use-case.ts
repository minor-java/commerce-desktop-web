import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { MetodosPago } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetMetodosPagoUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<MetodosPago> {
    return this.repo.getMetodosPago();
  }
}
