import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { ImpuestosMes } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetImpuestosMesUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  /** null si el negocio no es responsable de IVA. */
  execute(): Promise<ImpuestosMes | null> {
    return this.repo.getImpuestosMes();
  }
}
