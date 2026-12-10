const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const mongoose = require('mongoose');
const User = mongoose.model('users');

passport.use(
    new LocalStrategy(
        {
            usernameField: 'email'
        },
        async (username, password, done) => {

            // Locates the user by their email address.
            const q = await User.findOne({ email: username }).exec();

            if (!q) {
                return done(null, false, {
                    message: 'Incorrect username.'
                });
            }

            // Checks if the entered password is correct.
            if (!q.validPassword(password)) {
                return done(null, false, {
                    message: 'Incorrect password.'
                });
            }

            return done(null, q);
        }
    )
);
