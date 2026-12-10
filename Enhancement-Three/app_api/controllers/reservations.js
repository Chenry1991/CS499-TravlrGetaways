/**
 * Handles customer reservation requests.
 * Validates booking information, calculates reservation prices,
 * and restricts reservation retrieval to the authenticated customer.
 */

const mongoose = require('mongoose');

const Reservation = mongoose.model('reservations');
const Trip = mongoose.model('trips');

// Creates a reservation for the authenticated customer.
const reservationsCreate = async (req, res) => {
    try {

        // Gets the customer's ID from the JWT rather than the request
        // body to prevent reservations from being created for other users.
        const customerId = req.auth && req.auth._id;
        const { tripCode, travelers } = req.body;

        // Ensures the customer ID is present and is a valid MongoDB ObjectId.
        if (!customerId || !mongoose.isValidObjectId(customerId)) {
            return res.status(401).json({
                message: 'Valid customer authentication is required.'
            });
        }

        // Requires a whole number of travelers and limits group size
        // to a maximum of 20 travelers per reservation.
        if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
            return res.status(400).json({
                message: 'Travelers must be a whole number between 1 and 20.'
            });
        }

        // Rejects missing, empty, or invalid trip codes before
        // querying the database.
        if (typeof tripCode !== 'string' || !tripCode.trim()) {
            return res.status(400).json({
                message: 'A valid trip code is required.'
            });
        }

        // Retrieves the trip using its code to verify that it exists
        // and obtain the current booking information.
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

        // Uses the price stored in the database rather than accepting
        // a price from the client to prevent price manipulation.
        // Removes currency symbols and commas before converting
        // the stored price to a numeric value.
        const pricePerPerson = Number(
            String(trip.perPerson).replace(/[$,]/g, '').trim()
        );

        // Rejects invalid or negative booking prices.
        if (!Number.isFinite(pricePerPerson) || pricePerPerson < 0) {
            return res.status(400).json({
                message: 'This trip does not have a valid booking price.'
            });
        }

        // Rounds the total reservation price to two decimal places.
        const totalPrice = Math.round(pricePerPerson * travelers * 100) / 100;

        // Stores references to the customer and trip rather than
        // duplicating their information in the reservation document.
        // Stores the calculated booking price so future trip price
        // changes do not affect existing reservation totals.
        const reservation = await Reservation.create({
            customer: customerId,
            trip: trip._id,
            travelers,
            totalPrice
        });

        return res.status(201).json(reservation);

    } catch (err) {

        // Returns a general error message without exposing
        // internal database or application details.
        return res.status(500).json({
            message: 'Unable to create reservation.'
        });
    }
};

// Retrieves reservations belonging to the authenticated customer.
const reservationsList = async (req, res) => {
    try {

        // Gets the customer ID from the authenticated request.
        const customerId = req.auth && req.auth._id;

        if (!customerId || !mongoose.isValidObjectId(customerId)) {
            return res.status(401).json({
                message: 'Valid customer authentication is required.'
            });
        }

        // Filters reservations by customer ID to prevent users
        // from retrieving reservations belonging to other customers.
        // Populates the trip reference with its associated document
        // and sorts reservations from newest to oldest.
        const reservations = await Reservation
            .find({ customer: customerId })
            .populate('trip')
            .sort({ bookedAt: -1 })
            .exec();

        return res.status(200).json(reservations);

    } catch (err) {

        // Prevents internal error details from being exposed to clients.
        return res.status(500).json({
            message: 'Unable to retrieve reservations.'
        });
    }
};

// Exposes the reservation controllers for use by the API routes.
module.exports = {
    reservationsCreate,
    reservationsList
};