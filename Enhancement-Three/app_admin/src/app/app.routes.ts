/**
 * Defines the Angular admin application's navigation routes.
 * Requires administrator privileges for all protected pages.
 */

import { Routes } from '@angular/router';
import { TripListingComponent } from './trip-listing/trip-listing.component';
import { AddTripComponent } from './add-trip/add-trip.component';
import { EditTripComponent } from './edit-trip/edit-trip.component';
import { LoginComponent } from './login/login.component';
import { ReportsComponent } from './reports/reports.component';
import { adminGuard } from './guards/admin.guard';

// Defines the application's routes and their access requirements.
// Route guards control client-side navigation, while the backend
// API independently enforces authentication and authorization.
export const routes: Routes = [

  // Displays the trip listing to authenticated administrators.
  { path: '', component: TripListingComponent, canActivate: [adminGuard] },

  // Restricts trip creation and editing to administrator accounts.
  // The tripCode route parameter identifies the trip being edited.
  { path: 'add-trip', component: AddTripComponent, canActivate: [adminGuard] },
  { path: 'edit-trip/:tripCode', component: EditTripComponent, canActivate: [adminGuard] },

  // Restricts access to the reporting dashboard to administrators
  // to prevent unauthorized viewing of reservation and revenue data.
  { path: 'reports', component: ReportsComponent, canActivate: [adminGuard] },

  // Allows users to access the login page without authentication.
  { path: 'login', component: LoginComponent },

  // Redirects unknown paths to the trip listing, where the
  // administrator route guard is applied.
  { path: '**', redirectTo: '' }
];
