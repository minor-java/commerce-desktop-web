import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { EMPTY, catchError, Observable, throwError } from 'rxjs';
import { AuthService } from '../auth.service';
import { environment } from '../../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const auth = inject(AuthService);
  // 401 = sesión rechazada por el backend (usuario inactivo/bloqueado, sesiones invalidadas
  // tras restaurar un respaldo, token inválido). 403 es solo falta de permiso: no cierra sesión.
  const handleError = (error: unknown): Observable<never> => {
    const status = (error as { status?: number }).status;
    if (status === 401 && !req.url.includes('/auth/login')) {
      auth.logout();
      return EMPTY;
    }
    return throwError(() => error);
  };

  const token = req.url.includes('/auth/login') ? null : auth.getToken();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;
  return next(authReq).pipe(catchError(handleError));
};
