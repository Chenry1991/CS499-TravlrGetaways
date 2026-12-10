/**
 * Manages the administrator login form, input validation,
 * authentication responses, and navigation after successful login.
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { AuthenticationService } from '../services/authentication.service';

// Defines the standalone login component and its dependencies.
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  // Stores the user's login credentials and form error message.
  credentials: User = new User();
  password: string = '';
  formError: string = '';

  // Tracks whether a login request is currently processing.
  submitting: boolean = false;

  // Provides access to the authentication service and navigation.
  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) { }

  // Validates the required fields before submitting a login request.
  public onLoginSubmit(): void {

    // Prevents duplicate submissions while a request is processing.
    if (this.submitting) {
      return;
    }

    this.formError = '';

    if (!this.credentials.email || !this.password) {
      this.formError = 'All fields are required.';
      return;
    }

    this.doLogin();
  }

  // Subscribes to the authentication request so the response
  // is handled as soon as it arrives rather than after a fixed delay.
  private doLogin(): void {

    // Disables additional submissions while authentication is pending.
    this.submitting = true;

    this.authenticationService.login(this.credentials, this.password)
      .subscribe({
        next: () => {

          // Re-enables submissions when authentication completes.
          this.submitting = false;

          // Navigates to the trip listing after successful
          // administrator authentication.
          this.router.navigate(['/']);
        },
        error: (error) => {

          // Allows the user to retry after an unsuccessful login.
          this.submitting = false;

          // Distinguishes non-administrator accounts from
          // invalid credentials or other authentication failures.
          if (error?.message === 'ADMIN_REQUIRED') {
            this.formError = 'Administrator access is required to sign in to the admin site.';
          } else {
            this.formError = 'Unable to log in. Please check your email and password.';
          }
        }
      });
  }
}
