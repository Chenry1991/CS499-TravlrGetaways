import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

export const authGuard: CanActivateFn = () => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);

  // Checks if the user is logged in.
  if (authenticationService.isLoggedIn()) {
    return true;
  }

  // Redirects the user to the login page if they are not logged in.
  return router.createUrlTree(['/login']);
};