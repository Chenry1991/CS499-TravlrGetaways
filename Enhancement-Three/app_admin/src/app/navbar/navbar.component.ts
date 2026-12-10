/**
 * Manages the application's navigation bar.
 * Provides authentication and administrator role checks for
 * conditional navigation links and handles user logout.
 */

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Defines the standalone navigation component and its dependencies.
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {

  // Provides access to authentication information and navigation.
  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) { }

  ngOnInit() { }

  // Delegates authentication checks to the authentication service
  // to determine which navigation options should be displayed.
  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  // Determines whether administrator-only navigation links
  // should be displayed using the shared authentication service.
  // Route guards restrict navigation, and the backend API
  // enforces access permissions.
  public isAdmin(): boolean {
    return this.authenticationService.isAdmin();
  }

  // Removes the stored authentication token and redirects
  // the user to the login page.
  public onLogout(): void {
    this.authenticationService.logout();

    // Replaces the current browser history entry with the login
    // page rather than adding another navigation entry.
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}
