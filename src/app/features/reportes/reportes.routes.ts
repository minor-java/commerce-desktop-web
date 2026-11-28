import { Routes } from '@angular/router';
import { permisoGuard } from '../../core/auth/guards/role.guard';
import { PERMISOS } from '../../core/auth/permisos';
import { VENTAS_DIA_REPOSITORY } from './application/ports/ventas-dia.repository.token';
import { VentasDiaApi } from './infrastructure/api/ventas-dia.api';
import { ObtenerVentasDiaUseCase } from './application/use-cases/obtener-ventas-dia.use-case';

export const reportesRoutes: Routes = [
  {
    path: '',
    providers: [
      { provide: VENTAS_DIA_REPOSITORY, useClass: VentasDiaApi },
      ObtenerVentasDiaUseCase,
    ],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'ventas-por-dia' },
      {
        path: 'ventas-por-dia',
        canActivate: [permisoGuard(PERMISOS.REPORTE_VENTAS_DIA)],
        loadComponent: () =>
          import('./presentation/pages/ventas-por-dia/ventas-por-dia.component').then(
            m => m.VentasPorDiaComponent
          ),
      },
    ],
  },
];
