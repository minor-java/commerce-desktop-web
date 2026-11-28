import { inject, Injectable } from '@angular/core';
import { DASHBOARD_REPOSITORY } from '../ports/dashboard.repository.token';
import { ProductosSinVenta } from '../../domain/dashboard.model';

@Injectable({ providedIn: 'root' })
export class GetProductosSinVentaUseCase {
  private readonly repo = inject(DASHBOARD_REPOSITORY);

  execute(dias: number): Promise<ProductosSinVenta> {
    return this.repo.getProductosSinVenta(dias);
  }
}
