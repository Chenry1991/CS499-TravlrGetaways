import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {

  constructor(
    private authenticationService: AuthenticationService
  ) { }

  ngOnInit() { }

  // Checks if the user is logged in.
  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  // Logs the user out of the application.
  public onLogout(): void {
    this.authenticationService.logout();
  }
}