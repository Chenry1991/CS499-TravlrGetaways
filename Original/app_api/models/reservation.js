const mongoose = require('mongoose');

// Defines the reservation schema.
const reservationSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'trips',
        required: true
    },
    travelers: {
        type: Number,
        required: true,
        min: 1
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed'
    },
    bookedAt: {
        type: Date,
        default: Date.now
    }
});

// Creates the Reservation model.
const Reservation = mongoose.model('reservations', reservationSchema);

module.exports = Reservation;
