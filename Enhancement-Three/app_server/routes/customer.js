/**
 * Defines the customer-facing routes for login and registration.
 * Renders the corresponding Handlebars views, while authentication
 * and account creation are handled separately by the API.
 */

var express = require('express');
var router = express.Router();

// Displays the customer login page.
router.get('/login', function (req, res) {
    res.render('customer-login', {
        title: 'Customer Login'
    });
});

// Displays the customer registration page.
router.get('/register', function (req, res) {
    res.render('customer-register', {
        title: 'Customer Registration'
    });
});

// Exports the router for registration with the Express application.
module.exports = router;