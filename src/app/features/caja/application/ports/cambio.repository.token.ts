import { InjectionToken } from '@angular/core';
import { CambioRepository } from './cambio.repository';

export const CAMBIO_REPOSITORY = new InjectionToken<CambioRepository>('CAMBIO_REPOSITORY');
