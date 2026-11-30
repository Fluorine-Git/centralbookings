const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST /api/schedules
router.post('/', async (req, res) => {
    const {
        activity_id,
        location_id,
        schedule_date,
        start_time,
        end_time
    } = req.body;

    const numericActivityId = Number(activity_id);
    const numericLocationId =
        location_id === undefined || location_id === null || String(location_id).trim() === ''
        ? null
        : Number(location_id);

        if (!Number.isInteger(numericActivityId) || numericActivityId <= 0) {
            return res.status(400).json({ error: 'Valid activity_id is required' });
        }

        if(!schedule_date || !start_time || !end_time) {
            return res.status(400).json({
                error: 'Missing required fields: schedule_date, start_time, end_time'
            });
        }

        if (String(end_time) <= String(start_time)) {
            return res.status(400).json({
                error: 'end_time must be later than start_time'
            });
        }

        try{
            const [result] = await db.query(
                `
                INSERT INTO ACTIVITY_SCHEDULE (
                    activity_id,
                    location_id,
                    schedule_date,
                    schedule_start_time,
                    schedule_end_time
                ) VALUES (?, ?, ?, ?, ?)
                 `,
                 [numericActivityId, numericLocationId, schedule_date, start_time, end_time]
            );

            const [rows] = await db.query(
                `SELECT LPAD(?, 10, '0') AS formatted_schedule_id`,
                [result.insertId]
            );
            const formattedScheduleId = rows[0]?.formatted_schedule_id ?? String(result.insertId);

            res.status(201).json({
                message: 'Schedule created successfully!',
                schedule_id: result.insertId,
                formatted_schedule_id: formattedScheduleId,
                schedule: {
                    schedule_id: result.insertId,
                    formatted_schedule_id: formattedScheduleId,
                    activity_id: numericActivityId,
                    location_id: numericLocationId,
                    schedule_date,
                    schedule_start_time: start_time,
                    schedule_end_time: end_time
                }
            });
        } catch (err) {
            if (err.errno === 1452) {
                return res.status(400).json({
                    error: 'Invalid foreign key: activity_id or location_id does not exist'
                });
            }
            if (err.errno === 3819) {
                return res.status(400).json({
                    error: 'Invalid schedule times: end_time must be after start_time'
                });
            }
            console.error('Error creating schedule: ', err.message);
            res.status(500).json({ error: 'Failed to create schedule' });
        }
});

module.exports = router;