/**
 * Handles communication between the Angular reporting dashboard
 * and the reservation reporting API.
 * Centralizes authentication headers, optional date parameters,
 * and typed responses for all three report types.
 */

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthenticationService } from './authentication.service';
import { ReportSummary, TripReport, MonthlyReport } from '../models/reports';

// Makes a shared instance of the reporting service available
// throughout the Angular application.
@Injectable({
  providedIn: 'root'
})
export class ReportDataService {

  // Defines the base URL for all reservation reporting endpoints.
  private apiUrl = 'http://localhost:3000/api/reports';

  constructor(
    private http: HttpClient,
    private authenticationService: AuthenticationService
  ) { }

  // Explicitly attaches the current user's JWT to reporting requests.
  // The JwtInterceptor also attaches the token to API requests.
  // Administrator authorization is enforced by the backend API.
  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authenticationService.getToken()}`
    });
  }

  // Builds reusable, optional booking date parameters so all three
  // reporting endpoints use consistent date filtering.
  private getReportParams(startDate?: string, endDate?: string): HttpParams {

    let params = new HttpParams();

    // HttpParams is immutable, so each call to set() returns
    // a new instance that must be assigned back to params.

    // Adds the lower booking date boundary if provided.
    if (startDate) {
      params = params.set('startDate', startDate);
    }

    // Adds the upper booking date boundary if provided.
    if (endDate) {
      params = params.set('endDate', endDate);
    }

    // Omits unspecified dates so the API can return reports
    // without requiring both date boundaries.
    return params;
  }

  // Retrieves summary statistics for confirmed reservations,
  // including total reservations, travelers, and revenue.
  // Returns a typed Observable for the reporting component.
  getSummary(startDate?: string, endDate?: string): Observable<ReportSummary> {
    return this.http.get<ReportSummary>(
      `${this.apiUrl}/summary`,
      {
        headers: this.getAuthHeaders(),
        params: this.getReportParams(startDate, endDate)
      }
    );
  }

  // Retrieves confirmed reservation statistics grouped by trip.
  // Returns an array of typed trip reports for comparing
  // reservation activity and revenue across trips.
  getReportsByTrip(startDate?: string, endDate?: string): Observable<TripReport[]> {
    return this.http.get<TripReport[]>(
      `${this.apiUrl}/by-trip`,
      {
        headers: this.getAuthHeaders(),
        params: this.getReportParams(startDate, endDate)
      }
    );
  }

  // Retrieves confirmed reservation statistics grouped by month and year.
  // Returns an array of typed monthly reports for displaying
  // booking activity and revenue trends over time.
  getReportsByMonth(startDate?: string, endDate?: string): Observable<MonthlyReport[]> {
    return this.http.get<MonthlyReport[]>(
      `${this.apiUrl}/by-month`,
      {
        headers: this.getAuthHeaders(),
        params: this.getReportParams(startDate, endDate)
      }
    );
  }
}
