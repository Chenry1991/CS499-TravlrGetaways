/**
 * Defines the data structures returned by the reservation reporting API.
 * Provides consistent typing for the reporting service and dashboard.
 */

// Represents summary statistics for confirmed reservations.
// Provides the shared totals used by all three report types.
export interface ReportSummary {
  totalReservations: number;
  totalTravelers: number;
  totalRevenue: number;
}

// Extends the shared summary statistics with trip-specific information
// to avoid duplicating the reservation, traveler, and revenue fields.
export interface TripReport extends ReportSummary {
  tripId: string;

  // The trip code may be unavailable if the associated trip
  // document no longer exists in the database.
  tripCode?: string;

  // Defaults to 'Unknown Trip' if the associated trip no longer exists.
  tripName: string;
}

// Extends the shared summary statistics with year and month fields
// to support chronological reporting of booking activity.
export interface MonthlyReport extends ReportSummary {
  year: number;

  // Uses values 1–12 as returned by MongoDB's $month operator.
  month: number;
}
