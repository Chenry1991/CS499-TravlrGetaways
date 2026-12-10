const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['customer', 'admin'],
        default: 'customer'
    },
    hash: String,
    salt: String
});

// Sets the user's password.
userSchema.methods.setPassword = function(password) {

    // Generates a random salt.
    this.salt = crypto.randomBytes(16).toString('hex');

    // Hashes the password.
    this.hash = crypto.pbkdf2Sync(password, this.salt,
        1000, 64, 'sha512').toString('hex');
};

// Checks the password against the stored hash.
userSchema.methods.validPassword = function(password) {

    // Hashes the password for comparison.
    var hash = crypto.pbkdf2Sync(password,
        this.salt, 1000, 64, 'sha512').toString('hex');

    // Checks if the hashes match.
    return this.hash === hash;
};

// Generates a JSON Web Token.
userSchema.methods.generateJWT = function() {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            name: this.name,
            role: this.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
};

const User = mongoose.model('users', userSchema);
module.exports = User;
