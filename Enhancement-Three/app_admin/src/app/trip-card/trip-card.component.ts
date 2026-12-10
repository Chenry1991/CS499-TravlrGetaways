/**
 * Displays individual trip information within the trip listing.
 * Provides a role check for the conditional display of
 * administrative trip management options.
 */

import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

// Defines the standalone trip card component and its dependencies.
@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './trip-card.component.html',
  styleUrl: './trip-card.component.css'
})
export class TripCardComponent {

  // Receives the trip information from the parent component
  // for display within the individual trip card.
  @Input() trip: any;

  // Provides access to the shared authentication service.
  constructor(
    private authenticationService: AuthenticationService
  ) { }

  // Determines whether administrator-only trip management
  // options should be displayed.
  // Route guards restrict navigation, and the backend API
  // enforces access permissions.
  public isAdmin(): boolean {
    return this.authenticationService.isAdmin();
  }
}
