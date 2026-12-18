import { HttpInterceptorFn } from '@angular/common/http';

// An "interceptor" is a checkpoint that every HTTP request passes through before leaving Angular.

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Get saved token from login
  const token = localStorage.getItem('token');
  if (!token) {
    return next(req);
  }

  // Requests can't be changed, so make a copy with the extra header i.e. Authorization: Bearer <token>
  const requestWithToken = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });

  return next(requestWithToken);
};
