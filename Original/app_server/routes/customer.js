var express = require('express');
var router = express.Router();

// Displays the customer login page.
router.get('/login', function(req, res) {
    res.render('customer-login', {
        title: 'Customer Login'
    });
});

// Displays the customer registration page.
router.get('/register', function(req, res) {
    res.render('customer-register', {
        title: 'Customer Registration'
    });
});

module.exports = router;

