/**
 * Handles trip retrieval, creation, updates, and deletion
 * through Mongoose database operations.
 * Protects existing reservation records by checking for
 * associated reservations before deleting a trip.
 */

const mongoose = require('mongoose');

// Retrieves the registered trip and reservation models.
const Model = mongoose.model('trips');
const Reservation = mongoose.model('reservations');

// Retrieves all trips from the database.
const tripsList = async (req, res) => {
    const q = await Model
        .find({})
        .exec();

    if (!q || q.length === 0) {

        // Returns a 404 status if no trips are found.
        return res
            .status(404)
            .json({ message: 'No trips found' });
    } else {

        // Returns the list of trips with a successful response.
        return res
            .status(200)
            .json(q);
    }
};

// Retrieves trips matching the trip code supplied in the URL.
const tripsFindByCode = async (req, res) => {
    const q = await Model
        .find({ 'code': req.params.tripCode })
        .exec();

    if (!q || q.length === 0) {

        // Returns a 404 status if no matching trip is found.
        return res
            .status(404)
            .json({ message: 'Trip not found' });
    } else {

        // Returns matching trips as an array for the requesting client.
        return res
            .status(200)
            .json(q);
    }
};

// Adds a new trip to the database.
const tripsAddTrip = async (req, res) => {
    try {

        // Explicitly maps supported request fields to the trip model
        // rather than passing the entire request body to the database.
        const newTrip = await Model.create({
            code: req.body.code,
            name: req.body.name,
            length: req.body.length,
            start: req.body.start,
            resort: req.body.resort,
            perPerson: req.body.perPerson,
            image: req.body.image,
            description: req.body.description
        });

        // Returns the newly created trip with a 201 Created response.
        return res
            .status(201)
            .json(newTrip);
    } catch (err) {

        // Returns a 400 response when trip creation fails,
        // including failures caused by schema validation.
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// Updates an existing trip in the database.
const tripsUpdateTrip = async (req, res) => {
    try {

        // Identifies the existing trip using the original code
        // supplied in the URL, allowing the code itself to be updated.
        // Explicitly maps the supported fields from the request body.
        const updatedTrip = await Model.findOneAndUpdate(
            { code: req.params.tripCode },
            {
                code: req.body.code,
                name: req.body.name,
                length: req.body.length,
                start: req.body.start,
                resort: req.body.resort,
                perPerson: req.body.perPerson,
                image: req.body.image,
                description: req.body.description
            },

            // Returns the updated document and applies Mongoose
            // schema validators during the update operation.
            { new: true, runValidators: true }
        );

        if (!updatedTrip) {

            // Returns a 404 status if the trip is not found.
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        // Returns the updated trip with a successful response.
        return res
            .status(200)
            .json(updatedTrip);
    } catch (err) {

        // Returns a 400 response when the update fails,
        // including failures caused by schema validation.
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// Deletes an existing trip when no reservations reference it.
const tripsDeleteTrip = async (req, res) => {
    try {

        // Retrieves the trip to obtain its MongoDB document ID,
        // which is used by reservation documents to reference the trip.
        const trip = await Model.findOne({
            code: req.params.tripCode
        }).exec();

        if (!trip) {

            // Returns a 404 status if the trip is not found.
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        // Counts reservations referencing the trip's document ID.
        // Checks all reservation statuses to preserve both current
        // and historical reservation records.
        const reservationCount = await Reservation
            .countDocuments({ trip: trip._id })
            .exec();

        if (reservationCount > 0) {

            // Returns a 409 Conflict response to prevent deletion
            // when reservation documents reference the trip.
            // This application-level integrity check helps prevent
            // orphaned references between MongoDB collections.
            return res
                .status(409)
                .json({
                    message: 'This trip cannot be deleted because customers have reservations for it.'
                });
        }

        // Deletes the identified trip using its unique document ID
        // after confirming that no existing reservations reference it.
        await Model.deleteOne({ _id: trip._id }).exec();

        // Returns a successful response after the deletion operation.
        return res
            .status(200)
            .json({ message: 'Trip deleted successfully' });

    } catch (err) {

        // Logs unexpected deletion errors on the server while
        // returning a general error message to the requesting client.
        console.error('Error deleting trip:', err);

        return res
            .status(500)
            .json({ message: 'Unable to delete the trip.' });
    }
};

// Exports the controller functions for use by the API routes.
module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};