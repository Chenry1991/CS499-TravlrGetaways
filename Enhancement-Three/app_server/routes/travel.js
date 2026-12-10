/**
 * Defines the customer-facing travel routes.
 * Connects travel listing, trip details, and booking requests
 * to their corresponding controller functions.
 */

var express = require('express');
var router = express.Router();
const controller = require('../controllers/travel');

// Logs when the travel routes module is loaded.
console.log('Inside app_server, routes, travel.js');

// Displays the travel listing page and available search filters.
router.get('/', controller.travel);

// Displays the booking page for the selected trip.
// The code parameter identifies the requested travel package.
router.get('/:code/book', controller.tripBooking);

// Displays the details page for the selected trip.
// The code parameter identifies the requested travel package.
router.get('/:code', controller.tripDetails);

// Exports the router for registration with the Express application.
module.exports = router;