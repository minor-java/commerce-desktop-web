import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { DescuentosMes } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetDescuentosMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<DescuentosMes> {
    return this.repo.getDescuentosMes();
  }
}
