import { InjectionToken } from '@angular/core';
import { VencimientoRepository } from './vencimiento.repository';

export const VENCIMIENTO_REPOSITORY = new InjectionToken<VencimientoRepository>('VENCIMIENTO_REPOSITORY');
