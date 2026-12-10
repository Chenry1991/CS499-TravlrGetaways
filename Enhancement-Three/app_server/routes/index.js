/**
 * Defines the main customer-facing website routes.
 * Handles navigation to the homepage, travel news,
 * and customer reservation pages.
 */

var express = require('express');
var router = express.Router();
var ctrlMain = require('../controllers/main');

// Displays the main homepage.
router.get('/', ctrlMain.index);

// Displays the Travel News page.
router.get('/news', function (req, res) {
    res.render('news', {
        title: 'Travel News'
    });
});

// Displays the customer reservations page.
// Reservation data is retrieved through the authenticated API.
router.get('/reservations', function (req, res) {
    res.render('customer-reservations', {
        title: 'My Reservations'
    });
});

// Exports the router for registration with the Express application.
module.exports = router;