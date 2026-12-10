// API endpoint for the trip information.
const tripsEndpoint = 'http://localhost:3000/api/trips';
const options = {
  method: 'GET',
  headers: {
    'Accept': 'application/json'
  }
};

const travel = async (req, res) => {
  console.log('Inside app_server, controllers, travel.js travel function.');

  // Gets the search criteria from the URL query parameters.
  const location = typeof req.query.location === 'string'
    ? req.query.location.trim()
    : '';

  const maxPriceInput = typeof req.query.maxPrice === 'string'
    ? req.query.maxPrice.trim()
    : '';

  const maxPrice = maxPriceInput === '' ? null : Number(maxPriceInput);

  // Checks that the maximum price is a valid, nonnegative number.
  const invalidPrice = maxPriceInput !== '' &&
    (!Number.isFinite(maxPrice) || maxPrice < 0);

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
    // Gets the trip information from the API.
    const response = await fetch(tripsEndpoint, options);

    if (!response.ok) {
      throw new Error('Unable to retrieve travel packages.');
    }

    const json = await response.json();
    let message = null;
    let trips = json;

    if (!(json instanceof Array)) {
      message = 'API lookup error';
      trips = [];
    } else {
      if (!json.length) {
        message = 'No trips exist in our database!';
      }

      // Filters trips by destination name or resort.
      if (location) {
        const searchTerm = location.toLowerCase();

        trips = trips.filter(trip => {
          const name = String(trip.name || '').toLowerCase();
          const resort = String(trip.resort || '').toLowerCase();

          return name.includes(searchTerm) ||
            resort.includes(searchTerm);
        });
      }

      // Filters trips by maximum price per person.
      if (maxPrice !== null) {
        trips = trips.filter(trip => {
          const price = Number(trip.perPerson);

          return Number.isFinite(price) && price <= maxPrice;
        });
      }

      if (json.length && !trips.length) {
        message = 'No travel packages match your search criteria.';
      }
    }

    // Passes the trip information to the Travel page.
    res.render('travel', {
      title: 'Travlr Getaways',
      trips,
      message,
      location,
      maxPrice: maxPriceInput
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};

/* GET individual trip details view. */
const tripDetails = async (req, res) => {
  console.log('Inside app_server, controllers, travel.js tripDetails function.');

  // Gets the selected trip code from the URL.
  const tripCode = req.params.code;

  try {

    // Gets the selected trip information from the existing API.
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

    // Reads the trip information returned by the API.
    const tripData = await response.json();

    // Finds the trip matching the requested code.
    const trip = Array.isArray(tripData)
      ? tripData.find(item => item && item.code === tripCode)
      : tripData;

    // Handles cases where the requested trip does not exist.
    if (!trip || trip.code !== tripCode) {
      return res.status(404).send('Travel package not found.');
    }

    // Passes the selected trip information to the details page.
    res.render('trip-details', {
      title: `${trip.name} | Travlr Getaways`,
      trip
    });

  } catch (err) {
    console.error('Trip details lookup error:', err);
    res.status(500).send('Unable to load travel package details.');
  }
};

/* GET customer booking view. */
const tripBooking = async (req, res) => {
  console.log('Inside app_server, controllers, travel.js tripBooking function.');

  // Gets the trip code selected by the customer.
  const tripCode = req.params.code;

  try {

    // Retrieves the selected trip from the existing API.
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

    // The trip lookup API may return an array.
    const tripData = await response.json();

    const trip = Array.isArray(tripData)
      ? tripData.find(item => item && item.code === tripCode)
      : tripData;

    if (!trip || trip.code !== tripCode) {
      return res.status(404).send('Travel package not found.');
    }

    // Prevents customers from booking trips that have departed.
    if (new Date(trip.start).getTime() < Date.now()) {
      return res.status(400).send(
        'This trip has already departed and cannot be booked.'
      );
    }

    // Displays the booking form for the selected travel package.
    res.render('customer-booking', {
      title: `Book ${trip.name} | Travlr Getaways`,
      trip
    });

  } catch (err) {
    console.error('Trip booking lookup error:', err);
    res.status(500).send('Unable to load the booking page.');
  }
};

module.exports = {
  travel,
  tripDetails,
  tripBooking
};
