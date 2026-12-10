const express = require('express');
const router = express.Router();
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');
const reservationsController = require('../controllers/reservations');
const jwt = require('jsonwebtoken');

// Authenticates the JSON Web Token.
function authenticateJWT(req, res, next) {
    const authHeader = req.headers['authorization'];

    // Checks if an authorization header was provided.
    if (!authHeader) {
        return res.sendStatus(401);
    }

    // Gets the token from the authorization header.
    const headers = authHeader.split(' ');
    if (headers.length !== 2 || headers[0] !== 'Bearer' || !headers[1]) {
        return res.sendStatus(401);
    }

    const token = headers[1];

    // Verifies the token.
    jwt.verify(token, process.env.JWT_SECRET, (err, verified) => {
        if (err) {
            return res.sendStatus(401);
        }

        req.auth = verified;
        next();
    });
}

// Restricts trip management to administrator accounts.
function requireAdmin(req, res, next) {

    // Checks whether the authenticated user is an administrator.
    if (!req.auth || req.auth.role !== 'admin') {
        return res.status(403).json({
            message: 'Administrator access required.'
        });
    }

    next();
}

// Retrieves all of the available trips or adds a new trip.
router.route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, requireAdmin, tripsController.tripsAddTrip);

// Retrieves, updates, or deletes a specific trip.
router.route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, requireAdmin, tripsController.tripsUpdateTrip)
    .delete(authenticateJWT, requireAdmin, tripsController.tripsDeleteTrip);

// Registers a new user.
router.route('/register')
    .post(authController.register);

// Logs in a user.
router.route('/login')
    .post(authController.login);

// Retrieves reservations for the authenticated customer.
router.route('/reservations')
    .get(authenticateJWT, reservationsController.reservationsList)
    .post(authenticateJWT, reservationsController.reservationsCreate);

module.exports = router;
