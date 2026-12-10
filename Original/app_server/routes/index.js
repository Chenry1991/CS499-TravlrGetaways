var express = require('express');
var router = express.Router();
var ctrlMain = require('../controllers/main');

/* GET home page. */
router.get('/', ctrlMain.index);

// Displays the News page.
router.get('/news', function(req, res) {
  res.render('news', {
    title: 'Travel News'
  });
});

// Displays reservations for the signed-in customer.
router.get('/reservations', function(req, res) {
  res.render('customer-reservations', {
    title: 'My Reservations'
  });
});

module.exports = router;

