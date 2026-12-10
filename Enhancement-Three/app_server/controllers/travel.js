/**
 * Handles the customer-facing travel listing, trip details,
 * and booking views. Retrieves trip information through the
 * existing API and supports destination and price filtering.
 */

// Configures the trip API endpoint and reusable GET request options.
const tripsEndpoint = 'http://localhost:3000/api/trips';
const options = {
    method: 'GET',
    headers: {
        'Accept': 'application/json'
    }
};

// Displays available travel packages with optional search filters.
const travel = async (req, res) => {
    console.log('Inside app_server, controllers, travel.js travel function.');

    // Extracts search criteria from the URL query parameters.
    // Checks that each value is a string before trimming whitespace.
    const location = typeof req.query.location === 'string'
        ? req.query.location.trim()
        : '';

    const maxPriceInput = typeof req.query.maxPrice === 'string'
        ? req.query.maxPrice.trim()
        : '';

    // Converts the supplied price to a number.
    // Uses null when no maximum price filter is provided.
    const maxPrice = maxPriceInput === '' ? null : Number(maxPriceInput);

    // Validates that a supplied maximum price is finite and nonnegative.
    const invalidPrice = maxPriceInput !== '' &&
        (!Number.isFinite(maxPrice) || maxPrice < 0);

    // Rejects invalid price input while preserving the search criteria
    // so the customer can correct the entered value.
    if (invalidPrice) {
        return res.status(400).render('travel', {
            title: 'Travlr Getaways',
            trips: [],
            message: 'Please enter a valid maximum price.',
            location,
            maxPrice: maxPriceInput
        });
    }

    try {

        // Retrieves trip information through the existing API
        // rather than accessing the database directly.
        const response = await fetch(tripsEndpoint, options);

        if (!response.ok) {
            throw new Error('Unable to retrieve travel packages.');
        }

        const json = await response.json();
        let message = null;
        let trips = json;

        // Verifies that the API response contains an array of trips.
        if (!(json instanceof Array)) {
            message = 'API lookup error';
            trips = [];
        } else {

            // Handles a successful API response containing no trips.
            if (!json.length) {
                message = 'No trips exist in our database!';
            }

            // Performs a case-insensitive partial match against
            // the trip name or resort using the supplied location.
            if (location) {
                const searchTerm = location.toLowerCase();

                trips = trips.filter(trip => {
                    const name = String(trip.name || '').toLowerCase();
                    const resort = String(trip.resort || '').toLowerCase();

                    return name.includes(searchTerm) ||
                        resort.includes(searchTerm);
                });
            }

            // Filters the remaining trips by maximum price per person.
            // Excludes prices that cannot be converted to finite numbers.
            if (maxPrice !== null) {
                trips = trips.filter(trip => {
                    const price = Number(trip.perPerson);

                    return Number.isFinite(price) && price <= maxPrice;
                });
            }

            // Distinguishes an unsuccessful search from an empty trip list.
            if (json.length && !trips.length) {
                message = 'No travel packages match your search criteria.';
            }
        }

        // Passes the filtered trips, feedback message, and original
        // search criteria to the Travel page for rendering.
        res.render('travel', {
            title: 'Travlr Getaways',
            trips,
            message,
            location,
            maxPrice: maxPriceInput
        });

    } catch (err) {

        // Returns an error when the travel listing cannot be loaded.
        res.status(500).send(err.message);
    }
};

// Displays the details of an individual travel package.
const tripDetails = async (req, res) => {
    console.log('Inside app_server, controllers, travel.js tripDetails function.');

    // Retrieves the selected trip code from the URL route parameter.
    const tripCode = req.params.code;

    try {

        // Retrieves the selected trip through the existing API.
        // Encodes the trip code for safe inclusion in the URL path.
        const response = await fetch(
            `${tripsEndpoint}/${encodeURIComponent(tripCode)}`,
            options
        );

        // Distinguishes a missing trip from other API failures.
        if (response.status === 404) {
            return res.status(404).send('Travel package not found.');
        }

        if (!response.ok) {
            throw new Error('Unable to retrieve travel package details.');
        }

        // Parses the trip information returned by the API.
        const tripData = await response.json();

        // Supports either an array of trips or an individual trip object.
        // Searches for the matching trip code when an array is returned.
        const trip = Array.isArray(tripData)
            ? tripData.find(item => item && item.code === tripCode)
            : tripData;

        // Verifies that the returned trip matches the requested code.
        if (!trip || trip.code !== tripCode) {
            return res.status(404).send('Travel package not found.');
        }

        // Renders the details page using the selected trip information.
        res.render('trip-details', {
            title: `${trip.name} | Travlr Getaways`,
            trip
        });

    } catch (err) {

        // Logs lookup errors on the server while returning
        // a general error message to the customer.
        console.error('Trip details lookup error:', err);
        res.status(500).send('Unable to load travel package details.');
    }
};

// Displays the booking form for a selected travel package.
const tripBooking = async (req, res) => {
    console.log('Inside app_server, controllers, travel.js tripBooking function.');

    // Retrieves the trip code selected by the customer.
    const tripCode = req.params.code;

    try {

        // Retrieves the selected trip through the existing API.
        // Encodes the trip code before constructing the request URL.
        const response = await fetch(
            `${tripsEndpoint}/${encodeURIComponent(tripCode)}`,
            options
        );

        if (response.status === 404) {
            return res.status(404).send('Travel package not found.');
        }

        if (!response.ok) {
            throw new Error('Unable to retrieve travel package details.');
        }

        // Parses the API response and supports either an array
        // of trips or an individual trip object.
        const tripData = await response.json();

        const trip = Array.isArray(tripData)
            ? tripData.find(item => item && item.code === tripCode)
            : tripData;

        // Verifies that the requested travel package exists.
        if (!trip || trip.code !== tripCode) {
            return res.status(404).send('Travel package not found.');
        }

        // Prevents the booking form from being displayed for trips
        // whose departure timestamp is earlier than the current time.
        // Reservation creation is validated separately by the API.
        if (new Date(trip.start).getTime() < Date.now()) {
            return res.status(400).send(
                'This trip has already departed and cannot be booked.'
            );
        }

        // Renders the booking form using the selected trip information.
        res.render('customer-booking', {
            title: `Book ${trip.name} | Travlr Getaways`,
            trip
        });

    } catch (err) {

        // Logs booking lookup errors without exposing internal
        // error details to the customer.
        console.error('Trip booking lookup error:', err);
        res.status(500).send('Unable to load the booking page.');
    }
};

// Exports the controller functions for use by the travel routes.
module.exports = {
    travel,
    tripDetails,
    tripBooking
};