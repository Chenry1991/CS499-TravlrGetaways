/**
 * Manages the retrieval, editing, and deletion of existing trips.
 * Handles reactive form validation, administrator confirmation,
 * API responses, and navigation to the trip listing.
 */

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TripDataService } from '../services/trip-data.service';

// Defines the standalone edit trip component and its dependencies.
@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './edit-trip.component.html',
  styleUrl: './edit-trip.component.css'
})
export class EditTripComponent implements OnInit {

  // Stores the reactive form and original trip code from the route.
  tripForm: FormGroup;
  tripCode: string = '';

  // Provides access to form creation, API requests,
  // route parameters, and application navigation.
  constructor(
    private formBuilder: FormBuilder,
    private tripDataService: TripDataService,
    private route: ActivatedRoute,
    private router: Router
  ) {

    // Initializes the reactive form with required field validators.
    // Additional minimum price validation is defined in the template.
    this.tripForm = this.formBuilder.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      length: ['', Validators.required],
      start: ['', Validators.required],
      resort: ['', Validators.required],
      perPerson: ['', Validators.required],
      image: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  // Retrieves the existing trip information when the component loads.
  ngOnInit(): void {

    // Retains the original trip code so the correct database
    // record can be identified even if the form's code is edited.
    this.tripCode = this.route.snapshot.paramMap.get('tripCode') || '';

    if (this.tripCode) {
      this.tripDataService.getTrip(this.tripCode).subscribe({
        next: (data) => {

          // The API returns an array containing matching trips.
          if (data.length > 0) {
            const trip = data[0];

            // Populates the form with existing trip information.
            // Extracts the YYYY-MM-DD portion of the stored start
            // date for compatibility with the HTML date input.
            this.tripForm.patchValue({
              code: trip.code,
              name: trip.name,
              length: trip.length,
              start: trip.start.substring(0, 10),
              resort: trip.resort,
              perPerson: trip.perPerson,
              image: trip.image,
              description: trip.description
            });
          }
        },
        error: (error) => {
          console.error('Error retrieving trip:', error);
          alert('There was an error retrieving the trip.');
        }
      });
    }
  }

  // Saves changes to an existing trip after validating the form.
  onSubmit(): void {
    if (this.tripForm.valid && this.tripCode) {

      // Uses the original trip code to identify the record
      // and submits the updated values from the reactive form.
      this.tripDataService.updateTrip(this.tripCode, this.tripForm.value).subscribe({
        next: (response) => {
          console.log('Trip updated successfully:', response);
          alert('Trip updated successfully!');
          this.router.navigate(['/']);
        },
        error: (error) => {
          console.error('Error updating trip:', error);
          alert('There was an error updating the trip.');
        }
      });
    }
  }

  // Requests deletion of an existing trip after administrator confirmation.
  onDelete(): void {

    // Prevents deletion requests when the trip cannot be identified.
    if (!this.tripCode) {
      alert('Unable to identify the trip to delete.');
      return;
    }

    // Uses the trip name in the confirmation message,
    // falling back to the original trip code if unavailable.
    const tripName = this.tripForm.get('name')?.value || this.tripCode;

    // Requires explicit confirmation before performing
    // an irreversible deletion operation.
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tripName}"? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    // Uses the original trip code to identify the trip.
    // The backend checks authorization and existing reservations
    // before allowing the deletion to proceed.
    this.tripDataService.deleteTrip(this.tripCode).subscribe({
      next: (response) => {

        // Returns to the trip listing after successful deletion.
        alert(response.message || 'Trip deleted successfully.');
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error deleting trip:', error);

        // Handles reservation conflicts returned by the API when
        // deletion would affect a trip with existing reservations.
        if (error.status === 409) {
          alert(
            error.error?.message ||
            'This trip cannot be deleted because customers have reservations for it.'
          );

          // Handles missing or invalid authentication and
          // insufficient administrator permissions.
        } else if (error.status === 401 || error.status === 403) {
          alert('Administrator authentication is required to delete this trip.');

          // Handles trips that no longer exist in the database.
        } else if (error.status === 404) {
          alert('This trip could not be found. It may already have been deleted.');

          // Handles other unexpected deletion failures.
        } else {
          alert(
            error.error?.message ||
            'There was an error deleting the trip.'
          );
        }
      }
    });
  }
}
