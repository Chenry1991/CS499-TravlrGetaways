var express = require('express');
var router = express.Router();
const controller = require('../controllers/travel');

/* GET travel page. */
console.log('Inside app_server, routes, travel.js');
router.get('/', controller.travel);

/* GET customer booking page for the selected trip. */
router.get('/:code/book', controller.tripBooking);

/* GET individual trip details page. */
router.get('/:code', controller.tripDetails);

module.exports = router;