const mongoose = require('mongoose');
const User = require('../models/user');
const passport = require('passport');

const register = async (req, res) => {

    // Checks if all of the required fields are provided.
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    const user = new User({

        // Sets the user's name.
        name: req.body.name,

        // Sets the user's email address.
        email: req.body.email,

        // Sets the password without a value. 
        password: ''
    });

    // Sets the user's password.
    user.setPassword(req.body.password);

    try {

        // Saves the new user.
        await user.save();

        // Generates a token for the new user.
        const token = user.generateJWT();

        return res
            .status(200)
            .json({ token });

    } catch (err) {

        // Returns an error if the user cannot be saved.
        return res
            .status(400)
            .json({ message: 'Unable to register user.' });
    }
};

const login = (req, res) => {

    // Checks if the email and password are provided.
    if (!req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ message: 'All fields required' });
    }

    // Authenticates the user.
    passport.authenticate('local', (err, user, info) => {
        if (err) {

            // Returns an error if the authentication is unsuccessful. 
            return res
                .status(404)
                .json(err);
        }

        if (user) {

            // Generates a token if the login is successful.
            const token = user.generateJWT();
            res
                .status(200)
                .json({ token });
        } else {

            // Returns an error if the login is unsuccessful 
            res
                .status(401)
                .json(info);
        }
    })(req, res);
};

// Exports the registration and login. 
module.exports = {
    register,
    login
};