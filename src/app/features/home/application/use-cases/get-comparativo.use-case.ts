import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { ComparativoVentas } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetComparativoUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<ComparativoVentas> {
    return this.repo.getComparativo();
  }
}
