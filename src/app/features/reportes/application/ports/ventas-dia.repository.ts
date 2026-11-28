import { VentasDia } from '../../domain/ventas-dia.model';

export interface VentasDiaRepository {
  /** fecha AAAA-MM-DD. */
  obtener(fecha: string): Promise<VentasDia>;
}
