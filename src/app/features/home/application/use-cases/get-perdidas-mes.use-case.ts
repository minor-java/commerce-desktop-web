import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { PerdidasMes } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetPerdidasMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<PerdidasMes> {
    return this.repo.getPerdidasMes();
  }
}
