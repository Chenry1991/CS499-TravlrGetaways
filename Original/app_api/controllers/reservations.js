const mongoose = require('mongoose');

const Reservation = mongoose.model('reservations');
const Trip = mongoose.model('trips');

// Creates a reservation.
const reservationsCreate = async (req, res) => {
    try {

        // Gets the authenticated customer's ID from the JWT.
        const customerId = req.auth && req.auth._id;
        const { tripCode, travelers } = req.body;

        if (!customerId || !mongoose.isValidObjectId(customerId)) {
            return res.status(401).json({
                message: 'Valid customer authentication is required.'
            });
        }

        // Validates the requested number of travelers.
        if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
            return res.status(400).json({
                message: 'Travelers must be a whole number between 1 and 20.'
            });
        }

        if (typeof tripCode !== 'string' || !tripCode.trim()) {
            return res.status(400).json({
                message: 'A valid trip code is required.'
            });
        }

        // Finds the trip in MongoDB.
        const trip = await Trip.findOne({ code: tripCode }).exec();

        if (!trip) {
            return res.status(404).json({
                message: 'Trip not found.'
            });
        }

        // Prevents reservations for trips that have already departed.
        if (new Date(trip.start).getTime() < Date.now()) {
            return res.status(400).json({
                message: 'This trip has already departed.'
            });
        }

        // Calculates the total using the database price.
        const pricePerPerson = Number(
            String(trip.perPerson).replace(/[$,]/g, '').trim()
        );

        if (!Number.isFinite(pricePerPerson) || pricePerPerson < 0) {
            return res.status(400).json({
                message: 'This trip does not have a valid booking price.'
            });
        }

        const totalPrice = Math.round(pricePerPerson * travelers * 100) / 100;

        // Saves the reservation to MongoDB.
        const reservation = await Reservation.create({
            customer: customerId,
            trip: trip._id,
            travelers,
            totalPrice
        });

        return res.status(201).json(reservation);

    } catch (err) {
        return res.status(500).json({
            message: 'Unable to create reservation.'
        });
    }
};

// Retrieves reservations.
const reservationsList = async (req, res) => {
    try {
        const customerId = req.auth && req.auth._id;

        if (!customerId || !mongoose.isValidObjectId(customerId)) {
            return res.status(401).json({
                message: 'Valid customer authentication is required.'
            });
        }

        // Filters reservations by customer.
        const reservations = await Reservation
            .find({ customer: customerId })
            .populate('trip')
            .sort({ bookedAt: -1 })
            .exec();

        return res.status(200).json(reservations);

    } catch (err) {
        return res.status(500).json({
            message: 'Unable to retrieve reservations.'
        });
    }
};

module.exports = {
    reservationsCreate,
    reservationsList
};
