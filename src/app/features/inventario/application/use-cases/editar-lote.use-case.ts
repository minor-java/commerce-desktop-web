import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { Lote } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class EditarLoteUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(loteId: number, fechaVencimiento: string, codigoLote: string | null, cantidad: number | null): Promise<Lote> {
    return this.repo.editarLote(loteId, fechaVencimiento, codigoLote, cantidad);
  }
}
