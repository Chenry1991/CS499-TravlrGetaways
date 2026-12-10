import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-trip.component.html',
  styleUrl: './add-trip.component.css'
})
export class AddTripComponent {
  tripForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private tripDataService: TripDataService
  ) {

    // Creates the form and makes each field required.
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

  // Saves the new trip if the form is valid.
  onSubmit(): void {
    if (this.tripForm.valid) {
      this.tripDataService.addTrip(this.tripForm.value).subscribe({
        next: (response) => {
          console.log('Trip added successfully:', response);
          alert('Trip added successfully!');
          this.tripForm.reset();
        },

        // Displays an error if the trip cannot be added.
        error: (error) => {
          console.error('Error adding trip:', error);
          alert('There was an error adding the trip.');
        }
      });
    }
  }
}
