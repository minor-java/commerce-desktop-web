import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { ComprasMes } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetComprasMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<ComprasMes> {
    return this.repo.getComprasMes();
  }
}
