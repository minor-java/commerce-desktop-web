import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { ProductoLotes } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class CambiarControlVencimientoUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(productoId: number, controlaVencimiento: boolean, diasRetiroVencimiento: number | null): Promise<ProductoLotes> {
    return this.repo.cambiarControl(productoId, controlaVencimiento, diasRetiroVencimiento);
  }
}
