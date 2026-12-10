/**
 * Manages HTTP communication between the Angular application
 * and the backend API for trip management and authentication.
 * Returns Observables so calling components and services can
 * handle asynchronous responses and errors.
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';

// Makes the data service available throughout the Angular application.
@Injectable({
  providedIn: 'root'
})
export class TripDataService {

  // Defines the API endpoints for trip management and authentication.
  private apiUrl = 'http://localhost:3000/api/trips';
  private baseUrl = 'http://localhost:3000/api';

  // Provides access to Angular's HTTP client.
  constructor(
    private http: HttpClient
  ) { }

  // Retrieves all trips from the API.
  getTrips(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Sends a request to create a new trip.
  // Administrator authorization is enforced by the backend.
  addTrip(trip: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, trip);
  }

  // Retrieves a specific trip using its unique trip code.
  // Encodes the trip code for safe inclusion in the request URL.
  getTrip(tripCode: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${encodeURIComponent(tripCode)}`);
  }

  // Sends updated trip information to the API.
  // Administrator authorization is enforced by the backend.
  updateTrip(tripCode: string, trip: any): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${encodeURIComponent(tripCode)}`,
      trip
    );
  }

  // Sends a request to delete a specific trip.
  // Administrator authorization is enforced by the backend.
  deleteTrip(tripCode: string): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/${encodeURIComponent(tripCode)}`
    );
  }

  // Sends a login request and returns the authentication response
  // as an Observable for asynchronous processing.
  login(user: User, passwd: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('login', user, passwd);
  }

  // Sends a registration request and returns the authentication response.
  register(user: User, passwd: string): Observable<AuthResponse> {
    return this.handleAuthAPICall('register', user, passwd);
  }

  // Centralizes login and registration requests to avoid
  // duplicating request construction and HTTP communication logic.
  handleAuthAPICall(
    endpoint: string,
    user: User,
    passwd: string
  ): Observable<AuthResponse> {

    // Constructs the request body using the supplied user information.
    const formData = {
      name: user.name,
      email: user.email,
      password: passwd
    };

    // Sends the request to the appropriate authentication endpoint.
    return this.http.post<AuthResponse>(
      `${this.baseUrl}/${endpoint}`,
      formData
    );
  }
}
