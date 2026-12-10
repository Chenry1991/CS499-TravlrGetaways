/**
 * Handles then reservation reporting requests using MongoDB aggregation pipelines.
 * Supports summary statistics, trip statistics, monthly booking trends,
 * and optional booking date filters.
 */

const mongoose = require('mongoose');

const Reservation = mongoose.model('reservations');

/**
 * Validates a date string and converts it to a UTC Date object.
 *
 * @param {string} value - The date in YYYY-MM-DD format.
 * @returns {Date|null} The validated UTC date or null if invalid.
 */
const parseReportDate = (value) => {

    // Requires dates to use the YYYY-MM-DD format.
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    // Uses UTC midnight to prevent local time zone differences
    // from affecting report date boundaries.
    const date = new Date(`${value}T00:00:00.000Z`);

    // Rejects invalid dates by comparing the converted date to the
    // original value because JavaScript may normalize nonexistent dates.
    if (Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value) {
        return null;
    }

    return date;
};

/**
 * Builds a reusable filter for confirmed reservation reports.
 * Centralizes date validation and filtering to ensure consistent
 * results across all reporting endpoints.
 *
 * @param {Object} query - The request query parameters.
 * @param {string} [query.startDate] - Optional starting booking date.
 * @param {string} [query.endDate] - Optional ending booking date.
 * @returns {Object} An object containing the filter or a validation error.
 */
const buildReportFilter = (query) => {

    // Excludes cancelled reservations from report totals.
    const filter = {
        status: 'confirmed'
    };

    const { startDate, endDate } = query;

    let start;
    let end;

    // Validates the start date if one was provided.
    if (startDate !== undefined) {
        start = parseReportDate(startDate);

        if (!start) {
            return {
                error: 'Start date must be a valid date in YYYY-MM-DD format.'
            };
        }
    }

    // Validates the end date if one was provided.
    if (endDate !== undefined) {
        end = parseReportDate(endDate);

        if (!end) {
            return {
                error: 'End date must be a valid date in YYYY-MM-DD format.'
            };
        }
    }

    // Rejects reversed date ranges before querying the database.
    if (start && end && start > end) {
        return {
            error: 'Start date cannot be after the end date.'
        };
    }

    // Supports filtering by a start date, an end date, or both.
    // If neither date is provided, all confirmed reservations are included.
    if (start || end) {
        filter.bookedAt = {};

        if (start) {

            // Includes reservations booked on or after the start date.
            filter.bookedAt.$gte = start;
        }

        if (end) {

            // Uses midnight of the following day as an exclusive upper
            // boundary to include all reservations booked on the end date.
            const nextDay = new Date(end.getTime());
            nextDay.setUTCDate(nextDay.getUTCDate() + 1);

            filter.bookedAt.$lt = nextDay;
        }
    }

    return { filter };
};

// Retrieves summary statistics for confirmed reservations.
// Calculates totals within MongoDB rather than retrieving individual
// reservation documents and processing them in the application.
const reportsSummary = async (req, res) => {
    try {

        // Validates the supplied dates and builds the report filter.
        const { filter, error } = buildReportFilter(req.query);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const results = await Reservation.aggregate([

            // Filters reservations before grouping to reduce the number
            // of documents processed by subsequent stages. This allows
            // MongoDB to use the compound index on status and bookedAt
            // when appropriate.
            {
                $match: filter
            },

            // Groups all matching reservations into a single result
            // and calculates reservation, traveler, and revenue totals.
            {
                $group: {
                    _id: null,
                    totalReservations: { $sum: 1 },
                    totalTravelers: { $sum: '$travelers' },
                    totalRevenue: { $sum: '$totalPrice' }
                }
            },

            // Removes the grouping identifier and returns only the
            // fields required by the reporting dashboard.
            {
                $project: {
                    _id: 0,
                    totalReservations: 1,
                    totalTravelers: 1,
                    totalRevenue: 1
                }
            }
        ]).exec();

        // Returns zero totals when no reservations match the filter
        // to maintain a consistent response structure.
        const summary = results[0] || {
            totalReservations: 0,
            totalTravelers: 0,
            totalRevenue: 0
        };

        return res.status(200).json(summary);

    } catch (err) {

        // Returns a general error message without exposing
        // internal database or application details.
        return res.status(500).json({
            message: 'Unable to retrieve reservation summary.'
        });
    }
};

// Retrieves confirmed reservation statistics grouped by trip.
// Combines reservation totals with trip details to allow administrators
// to compare booking activity across travel packages.
const reportsByTrip = async (req, res) => {
    try {

        // Validates the supplied dates and builds the report filter.
        const { filter, error } = buildReportFilter(req.query);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const results = await Reservation.aggregate([

            // Restricts the aggregation to matching confirmed reservations.
            {
                $match: filter
            },

            // Groups reservations by their associated trip identifier
            // and calculates reservation, traveler, and revenue totals
            // for each trip.
            {
                $group: {
                    _id: '$trip',
                    totalReservations: { $sum: 1 },
                    totalTravelers: { $sum: '$travelers' },
                    totalRevenue: { $sum: '$totalPrice' }
                }
            },

            // Retrieves associated trip details from the trips collection.
            // Grouping before the lookup reduces the number of documents
            // requiring associated trip information.
            {
                $lookup: {
                    from: 'trips',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'tripDetails'
                }
            },

            // Converts the trip details array into an individual object.
            // Preserves reservation totals even if the associated trip
            // document no longer exists.
            {
                $unwind: {
                    path: '$tripDetails',
                    preserveNullAndEmptyArrays: true
                }
            },

            // Structures the response for the reporting dashboard and
            // provides a fallback name if trip information is unavailable.
            {
                $project: {
                    _id: 0,
                    tripId: '$_id',
                    tripCode: '$tripDetails.code',
                    tripName: {
                        $ifNull: ['$tripDetails.name', 'Unknown Trip']
                    },
                    totalReservations: 1,
                    totalTravelers: 1,
                    totalRevenue: 1
                }
            },

            // Sorts trips by reservation count in descending order.
            // Trips with equal reservation counts are sorted by name.
            {
                $sort: {
                    totalReservations: -1,
                    tripName: 1
                }
            }
        ]).exec();

        return res.status(200).json(results);

    } catch (err) {

        // Prevents internal error details from being exposed to clients.
        return res.status(500).json({
            message: 'Unable to retrieve reservation statistics by trip.'
        });
    }
};

// Retrieves confirmed reservation statistics grouped by month and year
// to allow administrators to identify booking trends over time.
const reportsByMonth = async (req, res) => {
    try {

        // Validates the supplied dates and builds the report filter.
        const { filter, error } = buildReportFilter(req.query);

        if (error) {
            return res.status(400).json({ message: error });
        }

        const results = await Reservation.aggregate([

            // Filters reservations before calculating monthly totals.
            {
                $match: filter
            },

            // Extracts the UTC year and month from each booking date.
            // Grouping by both values prevents reservations from the
            // same month in different years from being combined.
            {
                $group: {
                    _id: {
                        year: { $year: '$bookedAt' },
                        month: { $month: '$bookedAt' }
                    },
                    totalReservations: { $sum: 1 },
                    totalTravelers: { $sum: '$travelers' },
                    totalRevenue: { $sum: '$totalPrice' }
                }
            },

            // Separates the year and month into individual response
            // fields for use by the reporting dashboard.
            {
                $project: {
                    _id: 0,
                    year: '$_id.year',
                    month: '$_id.month',
                    totalReservations: 1,
                    totalTravelers: 1,
                    totalRevenue: 1
                }
            },

            // Sorts results chronologically by year and month.
            {
                $sort: {
                    year: 1,
                    month: 1
                }
            }
        ]).exec();

        return res.status(200).json(results);

    } catch (err) {

        // Prevents internal error details from being exposed to clients.
        return res.status(500).json({
            message: 'Unable to retrieve monthly reservation statistics.'
        });
    }
};

// Exposes the reporting controllers for use by the API routes.
module.exports = {
    reportsSummary,
    reportsByTrip,
    reportsByMonth
};