import { InjectionToken } from '@angular/core';
import { VentasDiaRepository } from './ventas-dia.repository';

export const VENTAS_DIA_REPOSITORY = new InjectionToken<VentasDiaRepository>('VENTAS_DIA_REPOSITORY');
