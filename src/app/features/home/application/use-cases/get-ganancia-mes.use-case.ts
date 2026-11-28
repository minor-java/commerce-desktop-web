import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { GananciaMes } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetGananciaMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<GananciaMes> {
    return this.repo.getGananciaMes();
  }
}
