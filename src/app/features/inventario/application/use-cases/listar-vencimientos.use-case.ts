import { inject, Injectable } from '@angular/core';
import { VENCIMIENTO_REPOSITORY } from '../ports/vencimiento.repository.token';
import { Semaforo, Vencimientos } from '../../domain/vencimiento.model';

@Injectable({ providedIn: 'root' })
export class ListarVencimientosUseCase {
  private readonly repo = inject(VENCIMIENTO_REPOSITORY);

  execute(semaforo: Semaforo | null, texto: string | null): Promise<Vencimientos> {
    return this.repo.listar(semaforo, texto);
  }
}
