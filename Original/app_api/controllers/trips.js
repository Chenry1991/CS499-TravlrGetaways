const mongoose = require('mongoose');
const Model = mongoose.model('trips');
const Reservation = mongoose.model('reservations');

// Gets the list of trips from the database.
const tripsList = async (req, res) => {
    const q = await Model
        .find({})
        .exec();

    if (!q || q.length === 0) {

        // Returns a 404 status error if no trips are found.
        return res
            .status(404)
            .json({ message: 'No trips found' });
    } else {

        // Returns the list of trips with a status of 200.
        return res
            .status(200)
            .json(q);
    }
};

// Gets a specific trip using the trip code.
const tripsFindByCode = async (req, res) => {
    const q = await Model
        .find({ 'code': req.params.tripCode })
        .exec();

    if (!q || q.length === 0) {

        // Returns a 404 status error if the trip is not found.
        return res
            .status(404)
            .json({ message: 'Trip not found' });
    } else {

        // Returns the selected trip with a status of 200.
        return res
            .status(200)
            .json(q);
    }
};

// Adds a new trip to the database.
const tripsAddTrip = async (req, res) => {
    try {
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

        // Returns the new trip with a status of 201.
        return res
            .status(201)
            .json(newTrip);
    } catch (err) {

        // Returns an error if the trip cannot be saved.
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// Updates an existing trip in the database.
const tripsUpdateTrip = async (req, res) => {
    try {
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
            { new: true, runValidators: true }
        );

        if (!updatedTrip) {

            // Returns a 404 status if the trip is not found.
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        // Returns the updated trip with a status of 200.
        return res
            .status(200)
            .json(updatedTrip);
    } catch (err) {

        // Returns an error if the trip cannot be updated.
        return res
            .status(400)
            .json({ message: err.message });
    }
};

// Deletes an existing trip from the database.
const tripsDeleteTrip = async (req, res) => {
    try {
        // Finds the trip before attempting deletion.
        const trip = await Model.findOne({
            code: req.params.tripCode
        }).exec();

        if (!trip) {

            // Returns a 404 status error if the trip is not found.
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        // Checks whether customers have existing reservations for the trip.
        const reservationCount = await Reservation
            .countDocuments({ trip: trip._id })
            .exec();

        if (reservationCount > 0) {

            // Prevents deletion when existing reservations reference the trip.
            return res
                .status(409)
                .json({
                    message: 'This trip cannot be deleted because customers have reservations for it.'
                });
        }

        // Deletes the trip.
        await Model.deleteOne({ _id: trip._id }).exec();

        // Returns a status of 200 when the trip is deleted.
        return res
            .status(200)
            .json({ message: 'Trip deleted successfully' });

    } catch (err) {

        // Returns an error if the trip cannot be deleted.
        console.error('Error deleting trip:', err);

        return res
            .status(500)
            .json({ message: 'Unable to delete the trip.' });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
