import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Runs before a protected page opens and decides whether access is allowed.
export const authGuard: CanActivateFn = (route, state) => {
  // Token saved at login. Missing token means the user is not logged in.
  const token = localStorage.getItem('token');

  if (token) {
    return true;
  }

  // Redirects to the login page instead of opening the requested page.
  return inject(Router).createUrlTree(['/login']);
};
