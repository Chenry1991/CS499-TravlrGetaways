/**
 * Configures the Express application, database connection,
 * authentication, Handlebars helpers, middleware, routes,
 * and application error handling.
 */

// Loads environment variables before initializing application dependencies.
require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var hbs = require('hbs');

// Initializes the MongoDB connection and registers database models.
require('./app_api/models/db');

// Configures Passport authentication.
var passport = require('passport');
require('./app_api/config/passport');

// Registers reusable Handlebars partials for customer-facing views.
hbs.registerPartials(path.join(__dirname, 'app_server', 'views', 'partials'));

// Formats trip dates for display using UTC to prevent
// date shifts caused by local time zone conversions.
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

// Removes existing currency formatting before converting
// trip prices into a consistent USD display format.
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

// Serializes data for use in client-side JavaScript.
// Escapes characters that could interfere with embedded
// scripts before returning the JSON as a Handlebars SafeString.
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

// Imports the customer-facing and API route modules.
var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var travelRouter = require('./app_server/routes/travel');
var customerRouter = require('./app_server/routes/customer');
var apiRouter = require('./app_api/routes/index');

// Creates the Express application.
var app = express();

// Allows cross-origin requests from the local Angular admin
// application, including requests containing JWT authorization headers.
// Authentication and authorization are enforced separately by API middleware.
app.use(cors({
    origin: 'http://localhost:4200',
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Configures the location and template engine for Handlebars views.
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'hbs');

// Configures request logging and parsing of JSON,
// URL-encoded form data, and cookies.
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Serves static assets from the public directory.
// Disables automatic index file serving so the homepage
// is handled by the Express router.
app.use(express.static(path.join(__dirname, 'public'), {
    index: false
}));

// Initializes Passport before processing application routes.
app.use(passport.initialize());

// Mounts customer-facing routes and API endpoints
// under their corresponding URL paths.
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/travel', travelRouter);
app.use('/customer', customerRouter);
app.use('/api', apiRouter);

// Generates a 404 error when no registered route matches the request.
app.use(function (req, res, next) {
    next(createError(404));
});

// Handles UnauthorizedError exceptions associated with express-jwt.
// The current JWT middleware returns 401 responses directly,
// so this handler is retained for compatibility.
app.use(function (err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({
            message: err.name + ': ' + err.message
        });
    }
    next(err);
});

// Handles remaining application errors.
app.use(function (err, req, res, next) {

    // Provides the error message in all environments but
    // exposes the full error object only in development.
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // Renders the error page using the associated HTTP status
    // or defaults to 500 for internal server errors.
    res.status(err.status || 500);
    res.render('error');
});

// Exports the configured application for the server entry point.
module.exports = app;