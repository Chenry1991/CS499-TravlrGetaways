/**
 * Manages client-side authentication, JWT storage, and user information.
 * Restricts login to administrator accounts within the Angular admin portal.
 * Token verification and access authorization are enforced by the backend.
 */

import { Inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from './trip-data.service';

// Makes a shared authentication service available throughout
// the Angular application.
@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  // Stores the authentication response returned by the API.
  authResp: AuthResponse = new AuthResponse();

  // Uses dependency injection to access browser storage
  // and the service responsible for authentication requests.
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) { }

  // Retrieves the saved JWT for authentication checks and API requests.
  public getToken(): string {
    const token = this.storage.getItem('travlr-token');

    // Returns an empty string if no token exists.
    if (!token) {
      return '';
    }

    return token;
  }

  // Saves the JWT in local storage so authentication information
  // remains available across page navigation and refreshes.
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  // Removes the locally stored JWT when the user logs out.
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

  // Decodes the JWT payload, converting Base64URL to Base64
  // so it can be decoded using the browser's atob() function.
  // Decoding the payload does not verify the token's signature.
  private decodeTokenPayload(token: string): any {
    const encodedPayload = token.split('.')[1];

    return JSON.parse(
      atob(encodedPayload.replace(/-/g, '+').replace(/_/g, '/'))
    );
  }

  // Checks whether a stored token exists and has not expired.
  // A malformed token may cause a decoding or parsing exception.
  public isLoggedIn(): boolean {
    const token: string = this.getToken();

    if (token) {

      // JWT expiration values are expressed in seconds,
      // while Date.now() returns milliseconds.
      const payload = this.decodeTokenPayload(token);
      return payload.exp > (Date.now() / 1000);
    } else {
      return false;
    }
  }

  // Checks the current user's role for client-side navigation
  // and conditional display of administrative functionality.
  // The backend independently verifies the JWT and administrator role.
  public isAdmin(): boolean {
    try {

      // Requires an existing, unexpired token before checking the role.
      if (!this.isLoggedIn()) {
        return false;
      }

      const token = this.getToken();
      const payload = this.decodeTokenPayload(token);

      return payload.role === 'admin';

    } catch {

      // Rejects administrator access if the stored token
      // cannot be decoded or parsed.
      return false;
    }
  }

  // Retrieves the current user's email and name from the JWT payload
  // for use within the Angular application.
  public getCurrentUser(): User {
    const token: string = this.getToken();
    const { email, name } = this.decodeTokenPayload(token);
    return { email, name } as User;
  }

  // Sends the user's credentials to the authentication API.
  // Saves the returned JWT only when the account has the administrator
  // role, preventing customer accounts from signing in to the admin site.
  // The backend API independently enforces administrator authorization.
  public login(user: User, passwd: string): Observable<void> {

    // Removes any previously stored token before a new login attempt.
    this.logout();

    return this.tripDataService.login(user, passwd).pipe(
      map((value: AuthResponse) => {

        // Rejects responses that do not include a token.
        if (!value || !value.token) {
          throw new Error('LOGIN_FAILED');
        }

        const payload = this.decodeTokenPayload(value.token);

        // Rejects non-administrator accounts without storing their token.
        if (payload.role !== 'admin') {
          throw new Error('ADMIN_REQUIRED');
        }

        // Rejects tokens that do not have a valid future expiration.
        if (!(payload.exp > (Date.now() / 1000))) {
          throw new Error('LOGIN_FAILED');
        }

        // Stores the authentication response after the role
        // and expiration checks have passed.
        this.authResp = value;
        this.saveToken(value.token);
      })
    );
  }

  // Sends the user's registration information to the API
  // and stores the returned JWT after successful registration.
  public register(user: User, passwd: string): void {
    this.tripDataService.register(user, passwd)
      .subscribe({
        next: (value: AuthResponse) => {
          if (value) {
            this.authResp = value;
            this.saveToken(this.authResp.token);
          }
        },
        error: (error: any) => {
          console.log('Error: ' + error);
        }
      });
  }
}
