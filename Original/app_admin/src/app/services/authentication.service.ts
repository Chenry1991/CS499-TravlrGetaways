import { Inject, Injectable } from '@angular/core';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from './trip-data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  // Stores the authentication response.
  authResp: AuthResponse = new AuthResponse();

  // Provides access to browser storage and the trip data service.
  constructor(
    @Inject(BROWSER_STORAGE) private storage: Storage,
    private tripDataService: TripDataService
  ) { }

  // Retrieves the saved token.
  public getToken(): string {
    const token = this.storage.getItem('travlr-token');

    // Returns an empty string if no token exists.
    if (!token) {
      return '';
    }

    return token;
  }

  // Saves the token in local storage.
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  // Removes the token when the user logs out.
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

  // Checks if the user is logged in and the token is still valid.
  public isLoggedIn(): boolean {
    const token: string = this.getToken();

    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > (Date.now() / 1000);
    } else {
      return false;
    }
  }

  // Retrieves the current user's information.
  public getCurrentUser(): User {
    const token: string = this.getToken();
    const { email, name } = JSON.parse(atob(token.split('.')[1]));
    return { email, name } as User;
  }

  // Logs in the user and saves the returned token.
  public login(user: User, passwd: string): void {
    this.tripDataService.login(user, passwd)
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

  // Registers a new user and saves the returned token.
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
