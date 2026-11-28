import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { ValorInventario } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetValorInventarioUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<ValorInventario> {
    return this.repo.getValorInventario();
  }
}
