/**
 * Configures the MongoDB connection, monitors connection
 * lifecycle events, handles application shutdown signals,
 * and registers the application's Mongoose models.
 */

const mongoose = require('mongoose');

// Uses the configured database host or defaults to the local machine.
// Connects to the travlr database on the specified MongoDB host.
const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = `mongodb://${host}/travlr`;

const readLine = require('readline');

// Delays the connection attempt by one second to allow
// the MongoDB server additional time to become available.
const connect = () => {
    setTimeout(() => mongoose.connect(dbURI), 1000);
}

// Monitors database connection lifecycle events and logs
// connection status and errors to the server console.
mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
    console.log('Mongoose connection error: ', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

// Provides Windows-specific handling of the SIGINT signal
// so keyboard interrupts can trigger application shutdown.
if (process.platform === 'win32') {
    const r1 = readLine.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    r1.on('SIGINT', () => {
        process.emit("SIGINT");
    });
}

// Closes the MongoDB connection and logs the reason for disconnection.
// Mongoose 7 and later return a Promise from close() rather than
// accepting a callback.
const gracefulShutdown = async (msg) => {
    try {
        await mongoose.connection.close();
        console.log(`Mongoose disconnected through ${msg}`);
    } catch (err) {
        console.log('Error closing the Mongoose connection: ', err);
    }
};

// Handles Nodemon restarts by awaiting the database shutdown
// attempt before re-emitting the restart signal.
process.once('SIGUSR2', async () => {
    await gracefulShutdown('nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
});

// Handles application termination, such as a keyboard interrupt.
// Waits for the database shutdown attempt before exiting.
process.on('SIGINT', async () => {
    await gracefulShutdown('app termination');
    process.exit(0);
});

// Handles external termination requests, including those
// issued when stopping a container.
process.on('SIGTERM', async () => {
    await gracefulShutdown('app shutdown');
    process.exit(0);
});

// Initiates the database connection when this module is loaded.
connect();

// Registers the Trip, User, and Reservation models with Mongoose.
// Model registration allows controllers to retrieve the models
// by name through mongoose.model().
require('./travlr');
require('./user');
require('./reservation');

// Exports the configured Mongoose instance.
module.exports = mongoose;