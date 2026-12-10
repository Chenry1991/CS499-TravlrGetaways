import { Component, OnInit } from '@angular/core';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [TripCardComponent],
  templateUrl: './trip-listing.component.html',
  styleUrl: './trip-listing.component.css'
})
export class TripListingComponent implements OnInit {
  trips: any[] = [];

  constructor(private tripDataService: TripDataService) {}

  // Gets the trips from the API when the component loads.
  ngOnInit(): void {
    this.tripDataService.getTrips().subscribe({
      next: (data) => {
        this.trips = data;
      },
      error: (error) => {

        // Displays an error if the trips cannot be retrieved.
        console.error('Error retrieving trips:', error);
      }
    });
  }
}
