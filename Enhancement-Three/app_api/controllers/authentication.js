/**
 * Handles user registration and login through the authentication API.
 * Supports password verification, default customer role assignment,
 * and JWT generation for authenticated users.
 */

const mongoose = require('mongoose');
const User = require('../models/user');
const passport = require('passport');

// Registers a new customer account.
const register = async (req, res) => {

    // Checks whether all required registration fields are provided.
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    // Explicitly maps registration fields rather than passing
    // the entire request body to the user model.
    // Does not accept a role from the request, allowing the
    // user schema to assign the default customer role.
    const user = new User({
        name: req.body.name,
        email: req.body.email,
        password: ''
    });

    // Generates the password hash and salt before saving the user.
    user.setPassword(req.body.password);

    try {

        // Saves the new user document to the database.
        await user.save();

        // Generates a signed JWT containing the new user's
        // identity and assigned role.
        const token = user.generateJWT();

        return res
            .status(200)
            .json({ token });

    } catch (err) {

        // Returns a general registration error without exposing
        // internal database error details to the client.
        return res
            .status(400)
            .json({ message: 'Unable to register user.' });
    }
};

// Authenticates an existing user.
const login = (req, res) => {

    // Checks whether the required login credentials are provided.
    if (!req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    // Uses Passport's local authentication strategy to verify
    // the supplied credentials against the stored user account.
    passport.authenticate('local', (err, user, info) => {
        if (err) {

            // Returns an error when the authentication strategy
            // encounters an error during execution.
            return res
                .status(404)
                .json(err);
        }

        if (user) {

            // Generates a signed JWT following successful authentication.
            // Supports both customer and administrator accounts,
            // with role-based authorization enforced by protected routes.
            const token = user.generateJWT();
            res
                .status(200)
                .json({ token });
        } else {

            // Returns a 401 Unauthorized response when
            // the supplied credentials are not accepted.
            res
                .status(401)
                .json(info);
        }
    })(req, res);
};

// Exports the authentication functions for use by the API routes.
module.exports = {
    register,
    login
};