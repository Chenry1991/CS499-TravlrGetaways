/**
 * Controls client-side navigation to administrator-only pages.
 * Redirects users without administrator privileges to the login page.
 * The backend API independently enforces administrator authorization.
 */

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Defines a functional route guard for administrative pages.
export const adminGuard: CanActivateFn = () => {

  // Uses Angular dependency injection to access authentication
  // information and handle navigation redirects.
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);

  // Allows users with an unexpired token containing the administrator
  // role to navigate to the requested page.
  // The authentication service handles token decoding exceptions.
  if (authenticationService.isAdmin()) {
    return true;
  }

  // Removes any stored token that did not pass the administrator check.
  authenticationService.logout();

  // Redirects unauthorized users to the login page.
  // Returning a UrlTree prevents activation of the requested route.
  return router.createUrlTree(['/login']);
};
