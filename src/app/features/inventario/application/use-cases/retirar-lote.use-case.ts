import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { MotivoRetiro } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class RetirarLoteUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(loteId: number, cantidad: number, motivo: MotivoRetiro): Promise<void> {
    return this.repo.retirarLote(loteId, cantidad, motivo);
  }
}
