import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  // Stores the user's login information.
  credentials: User = new User();
  password: string = '';
  formError: string = '';

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) { }

  // Checks the form before logging in.
  public onLoginSubmit(): void {
    this.formError = '';

    if (!this.credentials.email || !this.password) {
      this.formError = 'All fields are required.';
      return;
    }

    this.doLogin();
  }

  // Sends the login information to the authentication service.
  private doLogin(): void {
    this.authenticationService.login(this.credentials, this.password);

    if (this.authenticationService.isLoggedIn()) {
      this.router.navigate(['/']);
    } else {

      // Waits for the login request to complete.
      setTimeout(() => {
        if (this.authenticationService.isLoggedIn()) {
          this.router.navigate(['/']);
        } else {
          this.formError = 'Unable to log in. Please try again.';
        }
      }, 3000);
    }
  }
}
