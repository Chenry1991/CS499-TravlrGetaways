const models = require('./db');
const Trip = models.model('trips');
const fs = require('fs');

var trips = JSON.parse(fs.readFileSync('./data/trips.json','utf8'));

// Deletes any existing records, then inserts the seed data.
const seedDB = async () => {
    await Trip.deleteMany({});
    await Trip.insertMany(trips);
};

seedDB().then(async () => {
    await models.connection.close();
    process.exit(0);
});