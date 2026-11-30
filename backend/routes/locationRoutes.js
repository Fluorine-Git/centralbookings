const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /api/locations
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                LOCATION_ID AS location_id,
                LOCATION_NAME AS location_name
            FROM LOCATION
            ORDER BY LOCATION_NAME ASC
            `);
            res.json(rows);
    } catch (err) {
        console.error('Error fetching locations: ', err.message);
        res.status(500).json({ error: 'Failed to fetch locations' });
    }
});

module.exports = router;