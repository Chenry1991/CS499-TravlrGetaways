/**
 * Defines the application's API routes and access requirements.
 * Uses JWT authentication and role-based authorization to protect
 * customer reservations and administrative functionality.
 */

const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const reservationsController = require('../controllers/reservations');
const reportsController = require('../controllers/reports');
const jwt = require('jsonwebtoken');

// Authenticates incoming requests by validating the JSON Web Token.
// Rejects requests with missing, malformed, or invalid tokens.
function authenticateJWT(req, res, next) {
    const authHeader = req.headers['authorization'];

    // Rejects requests without an authorization header.
    if (!authHeader) {
        return res.sendStatus(401);
    }

    // Requires the authorization header to follow the Bearer token
    // format before attempting to verify the token.
    const headers = authHeader.split(' ');
    if (headers.length !== 2 || headers[0] !== 'Bearer' || !headers[1]) {
        return res.sendStatus(401);
    }

    const token = headers[1];

    // Verifies the token using the secret stored in the environment
    // variables rather than hardcoding the secret in the application.
    jwt.verify(token, process.env.JWT_SECRET, (err, verified) => {
        if (err) {
            return res.sendStatus(401);
        }

        // Attaches the verified token payload to the request so
        // subsequent middleware and controllers can access the
        // authenticated user's identity and role.
        req.auth = verified;
        next();
    });
}

// Restricts administrative functionality to administrator accounts.
// Runs after JWT authentication so authorization decisions are
// based on the verified token payload.
function requireAdmin(req, res, next) {

    // Returns a 403 Forbidden response when the authenticated
    // user does not have the required administrator role.
    if (!req.auth || req.auth.role !== 'admin') {
        return res.status(403).json({
            message: 'Administrator access required.'
        });
    }

    next();
}

// Allows public access to the trip listing while restricting
// the creation of new trips to authenticated administrators.
router.route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, requireAdmin, tripsController.tripsAddTrip);

// Allows public access to individual trip details while restricting
// trip updates and deletions to authenticated administrators.
router.route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, requireAdmin, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, requireAdmin, tripsController.tripsDeleteTrip);

// Registers a new user with the default customer role.
// The registration controller does not accept a role from the
// request body, preventing users from registering as administrators.
router.route('/register')
    .post(authController.register);

// Authenticates a user and returns a JWT upon successful login.
router.route('/login')
    .post(authController.login);

// Requires authentication to retrieve or create reservations.
// The reservation controller uses the authenticated user's ID
// to associate reservations with the correct customer.
router.route('/reservations')
    .get(authenticateJWT, reservationsController.reservationsList)
    .post(authenticateJWT, reservationsController.reservationsCreate);

// Reporting endpoints require both authentication and administrator
// authorization to prevent unauthorized access to business statistics.
// Authentication runs first, followed by role verification, before
// the request reaches the reporting controller.

// Retrieves summary statistics for confirmed reservations.
router.route('/reports/summary')
    .get(authenticateJWT, requireAdmin, reportsController.reportsSummary);

// Retrieves confirmed reservation statistics grouped by trip.
router.route('/reports/by-trip')
    .get(authenticateJWT, requireAdmin, reportsController.reportsByTrip);

// Retrieves confirmed reservation statistics grouped by month and year.
router.route('/reports/by-month')
    .get(authenticateJWT, requireAdmin, reportsController.reportsByMonth);

// Exports the configured router for use by the Express application.
module.exports = router;