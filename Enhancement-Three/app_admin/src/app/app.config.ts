import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { authInterceptProvider } from './utils/jwt.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [

    // Sets up the application routes.
    provideRouter(routes),

    // Registers the HTTP client and JWT interceptor.
    provideHttpClient(withInterceptorsFromDi()),
    authInterceptProvider
  ]
};
