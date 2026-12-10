/**
 * Defines the reservation data model and its validation rules.
 * Establishes relationships between customers and trips and
 * defines the compound index used to support reservation reporting.
 */

const mongoose = require('mongoose');

// Defines the structure and validation requirements for reservations.
const reservationSchema = new mongoose.Schema({

    // References the customer who created the reservation
    // rather than duplicating customer information.
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    // References the associated trip and supports retrieval
    // of trip details through population and aggregation lookups.
    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'trips',
        required: true
    },

    // Requires at least one traveler. Additional validation,
    // including the maximum group size, occurs in the controller.
    travelers: {
        type: Number,
        required: true,
        min: 1
    },

    // Stores the total price calculated at the time of booking
    // to preserve historical revenue when trip prices change.
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },

    // Restricts reservations to confirmed or cancelled statuses.
    // Reporting queries include only confirmed reservations.
    status: {
        type: String,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed'
    },

    // Records the date and time the reservation is created.
    // Supports date range filtering and monthly reporting.
    bookedAt: {
        type: Date,
        default: Date.now
    }
});

// Creates a compound index to support reservation reporting queries.
// Status is indexed first because all reporting queries filter by
// confirmed status, followed by bookedAt for optional date range filtering.
// This can reduce the number of documents examined during aggregation.
reservationSchema.index(
    { status: 1, bookedAt: 1 },
    { name: 'status_bookedAt_idx' }
);

// Registers the reservation schema with Mongoose.
const Reservation = mongoose.model('reservations', reservationSchema);

// Exports the Reservation model for use by other application modules.
module.exports = Reservation;