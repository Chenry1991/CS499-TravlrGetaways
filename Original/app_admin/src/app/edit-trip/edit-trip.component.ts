import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './edit-trip.component.html',
  styleUrl: './edit-trip.component.css'
})
export class EditTripComponent implements OnInit {
  tripForm: FormGroup;
  tripCode: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private tripDataService: TripDataService,
    private route: ActivatedRoute,
    private router: Router
  ) {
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

// Gets the trip information when the page loads.
  ngOnInit(): void {
    this.tripCode = this.route.snapshot.paramMap.get('tripCode') || '';

    if (this.tripCode) {
      this.tripDataService.getTrip(this.tripCode).subscribe({
        next: (data) => {
          if (data.length > 0) {
            const trip = data[0];

            // Fills in the form with the existing trip information.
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

  // Saves changes to an existing trip.
  onSubmit(): void {
    if (this.tripForm.valid && this.tripCode) {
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

  // Deletes an existing trip.
  onDelete(): void {
    if (!this.tripCode) {
      alert('Unable to identify the trip to delete.');
      return;
    }

    const tripName = this.tripForm.get('name')?.value || this.tripCode;

    // Confirms the administrator wants to delete the selected trip.
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tripName}"? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.tripDataService.deleteTrip(this.tripCode).subscribe({
      next: (response) => {

        // Returns to the trip listing after successful deletion.
        alert(response.message || 'Trip deleted successfully.');
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error deleting trip:', error);

        // Error if a trip is reserved. 
        if (error.status === 409) {
          alert(
            error.error?.message ||
            'This trip cannot be deleted because customers have reservations for it.'
          );
        } else if (error.status === 401 || error.status === 403) {
          alert('Administrator authentication is required to delete this trip.');
        } else if (error.status === 404) {
          alert('This trip could not be found. It may already have been deleted.');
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
