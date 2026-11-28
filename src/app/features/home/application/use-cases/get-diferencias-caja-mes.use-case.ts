import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { DiferenciasCaja } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetDiferenciasCajaMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(): Promise<DiferenciasCaja> {
    return this.repo.getDiferenciasCajaMes();
  }
}
