import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './trip-card.component.html',
  styleUrl: './trip-card.component.css'
})
export class TripCardComponent {

  // Receives the trip information.
  @Input() trip: any;

  constructor(
    private authenticationService: AuthenticationService
  ) { }

  // Checks if the user is logged in.
  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }
}