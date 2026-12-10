/**
 * Manages the reservation reporting dashboard.
 * Coordinates report retrieval, booking date filters, loading states,
 * error handling, and the presentation of reservation statistics.
 */

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ReportDataService } from '../services/report-data.service';
import { ReportSummary, TripReport, MonthlyReport } from '../models/reports';

// Defines the standalone reporting component and its dependencies.
// FormsModule supports binding the date inputs to component properties.
@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {

  // Initializes the overall reservation statistics with zero values
  // before reporting data is retrieved from the API.
  summary: ReportSummary = {
    totalReservations: 0,
    totalTravelers: 0,
    totalRevenue: 0
  };

  // Stores aggregated reservation statistics grouped by trip and month.
  tripReports: TripReport[] = [];
  monthlyReports: MonthlyReport[] = [];

  // Stores the dates currently selected by the administrator.
  startDate: string = '';
  endDate: string = '';

  // Stores the date filters used by the reporting requests.
  // Keeping selected and applied dates separate prevents unapplied
  // changes to the date inputs from affecting report refreshes.
  appliedStartDate: string = '';
  appliedEndDate: string = '';

  // Tracks the loading state and separates API errors from
  // client-side date validation errors.
  loading: boolean = true;
  errorMessage: string = '';
  filterError: string = '';

  constructor(private reportDataService: ReportDataService) { }

  // Retrieves the initial reporting data when the component loads.
  // Empty date filters allow all confirmed reservations to be included.
  ngOnInit(): void {
    this.loadReports();
  }

  // Validates and applies the selected booking date filters.
  applyFilters(): void {

    // Prevents additional filter requests while reports are loading.
    if (this.loading) {
      return;
    }

    this.filterError = '';

    // Ensures the start date is not after the end date.
    // Dates from the date inputs use YYYY-MM-DD format, allowing
    // chronological comparison using string values.
    // The backend also validates dates before querying the database.
    if (this.startDate && this.endDate &&
      this.startDate > this.endDate) {
      this.filterError = 'Start date cannot be after the end date.';
      return;
    }

    // Updates the active filters only after validation succeeds.
    this.appliedStartDate = this.startDate;
    this.appliedEndDate = this.endDate;

    this.loadReports();
  }

  // Clears the date filters and retrieves all confirmed reservations.
  resetFilters(): void {

    // Prevents additional filter requests while reports are loading.
    if (this.loading) {
      return;
    }

    // Clears both the displayed date inputs and the active filters
    // to keep the dashboard and reporting requests consistent.
    this.startDate = '';
    this.endDate = '';
    this.appliedStartDate = '';
    this.appliedEndDate = '';
    this.filterError = '';

    this.loadReports();
  }

  // Retrieves all three reports using the currently applied filters.
  // Also supports refreshing the dashboard without changing its filters.
  loadReports(): void {
    this.loading = true;
    this.errorMessage = '';

    // Uses forkJoin to retrieve all three reports concurrently.
    // Waits for all requests to complete successfully before updating
    // the dashboard, preventing partial updates when a request fails.
    // Each request uses the same applied booking date filters.
    forkJoin({
      summary: this.reportDataService.getSummary(
        this.appliedStartDate,
        this.appliedEndDate
      ),
      trips: this.reportDataService.getReportsByTrip(
        this.appliedStartDate,
        this.appliedEndDate
      ),
      months: this.reportDataService.getReportsByMonth(
        this.appliedStartDate,
        this.appliedEndDate
      )
    }).subscribe({
      next: (data) => {

        // Updates all three report sections together after
        // the API requests have completed successfully.
        this.summary = data.summary;
        this.tripReports = data.trips;
        this.monthlyReports = data.months;
        this.loading = false;
      },
      error: (error) => {

        // Clears the loading state even when a request fails,
        // allowing the administrator to retry.
        this.loading = false;

        // Distinguishes invalid filters, authentication failures,
        // insufficient permissions, and other request failures.
        if (error.status === 400) {
          this.errorMessage = error.error?.message ||
            'Invalid date filters.';
        } else if (error.status === 401) {
          this.errorMessage = 'Please log in to view reports.';
        } else if (error.status === 403) {
          this.errorMessage = 'Administrator access is required to view reports.';
        } else {
          this.errorMessage = 'Unable to retrieve reporting data. Please try again.';
        }

        // Logs request error details to assist with troubleshooting.
        console.error('Error retrieving reports:', error);
      }
    });
  }

  // Converts the numeric month returned by MongoDB into a readable
  // month name for display in the monthly reporting table.
  getMonthName(month: number): string {
    const months = [
      'January', 'February', 'March', 'April',
      'May', 'June', 'July', 'August',
      'September', 'October', 'November', 'December'
    ];

    // MongoDB returns month values from 1 to 12, while JavaScript
    // arrays use zero-based indexing. Provides a fallback if the
    // supplied month does not correspond to an array entry.
    return months[month - 1] || 'Unknown';
  }
}
