const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET /api/organizers
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                ORGANIZER_ID AS organizer_id,
                ORGANIZER_NAME AS organizer_name
            FROM ORGANIZER
            ORDER BY ORGANIZER_NAME ASC
            `);
            res.json(rows);
    } catch (err) {
        console.error('Error fetching organizers: ', err.message);
        res.status(500).json({ error: 'Failed to fetch organizers' });
    }
});

module.exports = router;