/**
 * Defines the user schema and authentication methods.
 * Supports password hashing, password verification, and
 * JWT generation with role information for access control.
 */

const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Defines the structure and constraints of user documents.
const userSchema = new mongoose.Schema({
    email: {
        type: String,

        // Defines a unique index to prevent duplicate email addresses.
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },

    // Restricts user roles to customer or admin.
    // Defaults to customer when no role is supplied.
    role: {
        type: String,
        enum: ['customer', 'admin'],
        default: 'customer'
    },

    // Stores the password hash and salt rather than
    // storing the original password in the database.
    hash: String,
    salt: String
});

/**
 * Generates a random salt and derives a password hash
 * using PBKDF2. Intended to be called before the user
 * document is saved.
 *
 * @param {string} password - The user's plaintext password.
 */
userSchema.methods.setPassword = function (password) {

    // Generates a random 16-byte salt and converts it to hexadecimal.
    this.salt = crypto.randomBytes(16).toString('hex');

    // Derives a 64-byte password hash using the generated salt,
    // 1,000 iterations, and the SHA-512 digest algorithm.
    this.hash = crypto.pbkdf2Sync(password, this.salt,
        1000, 64, 'sha512').toString('hex');
};

/**
 * Verifies a supplied password against the stored password hash.
 *
 * @param {string} password - The password supplied during login.
 * @returns {boolean} Whether the calculated and stored hashes match.
 */
userSchema.methods.validPassword = function (password) {

    // Derives a hash using the stored salt and the same
    // algorithm and parameters used when setting the password.
    var hash = crypto.pbkdf2Sync(password,
        this.salt, 1000, 64, 'sha512').toString('hex');

    // Compares the calculated hash with the stored hash.
    return this.hash === hash;
};

/**
 * Generates a signed JSON Web Token containing the user's
 * identity and role for authentication and authorization.
 *
 * @returns {string} A signed JWT that expires after one hour.
 */
userSchema.methods.generateJWT = function () {

    // Includes the user's role so protected API routes can
    // enforce role-based access after verifying the token.
    // Uses an environment variable for the signing secret
    // rather than storing the secret directly in the source code.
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

// Registers the user model with Mongoose.
const User = mongoose.model('users', userSchema);

// Exports the model for use by authentication and other application modules.
module.exports = User;