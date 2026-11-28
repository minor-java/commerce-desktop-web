import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { VentasDiaRepository } from '../../application/ports/ventas-dia.repository';
import { VentasDia } from '../../domain/ventas-dia.model';

@Injectable()
export class VentasDiaApi implements VentasDiaRepository {
  private readonly http = inject(HttpClient);

  obtener(fecha: string): Promise<VentasDia> {
    const params = new HttpParams().set('fecha', fecha);
    return firstValueFrom(this.http.get<VentasDia>(`${environment.apiUrl}/reportes/ventas-dia`, { params }));
  }
}
