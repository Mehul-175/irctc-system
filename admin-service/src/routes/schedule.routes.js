const express = require('express');
const { createSchedule, getAllSchedules, cancelSchedule } = require('../controllers/schedule.controller');
const { getUserContext } = require('../middlewares/getUserContext.middleware');

const router = express.Router();
router.use(getUserContext)

router.post("/schedule", createSchedule);
router.put('/schedule/:scheduleId', cancelSchedule);
router.get('/schedule', getAllSchedules);

module.exports = router;