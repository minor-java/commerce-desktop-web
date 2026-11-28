import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { ProductoLotes } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class ConsultarLotesProductoUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(productoId: number): Promise<ProductoLotes> {
    return this.repo.lotesDeProducto(productoId);
  }
}
