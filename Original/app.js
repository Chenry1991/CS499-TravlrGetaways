require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var hbs = require('hbs');
require('./app_api/models/db');

// Sets up the Passport authentication. 
var passport = require('passport');
require('./app_api/config/passport');

hbs.registerPartials(path.join(__dirname, 'app_server', 'views', 'partials'));

// Formats the trip dates. 
hbs.registerHelper('formatDate', function (dateValue) {
  if (!dateValue) {
    return 'Date unavailable';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });
});

// Formats the trip prices into USD. 
hbs.registerHelper('formatCurrency', function (value) {
  const amount = Number(
    String(value).replace(/[$,]/g, '').trim()
  );

  if (!Number.isFinite(amount)) {
    return 'Price unavailable';
  }

  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD'
  });
});

// Converts data to JSON for use in JavaScript. 
hbs.registerHelper('json', function (value) {
  return new hbs.SafeString(
    JSON.stringify(value)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029')
  );
});

var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var travelRouter = require('./app_server/routes/travel');
var customerRouter = require('./app_server/routes/customer');
var apiRouter = require('./app_api/routes/index');

var app = express();

// Allows the admin side to communicate with the API. 
app.use(cors({
  origin: 'http://localhost:4200',
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Sets up Handlebars views. 
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'hbs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Serves static files without using the default homepage. 
app.use(express.static(path.join(__dirname, 'public'), {
  index: false
}));

// Starts Passport. 
app.use(passport.initialize());

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/travel', travelRouter);
app.use('/customer', customerRouter);
app.use('/api', apiRouter);

// Handles pages that are not found. 
app.use(function(req, res, next) {
  next(createError(404));
});

// Handles unauthorized access. 
app.use(function(err, req, res, next) {
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      message: err.name + ': ' + err.message
    });
  }
  next(err);
});

// Handles other application errors. 
app.use(function(err, req, res, next) {

  // Sets the error information.
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // Shows the error page. 
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
