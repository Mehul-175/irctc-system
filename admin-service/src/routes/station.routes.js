const express = require('express');
const { createStation, getAllStations, getStationById } = require('../controllers/station.controller');

const {getUserContext} = require('../middlewares/getUserContext.middleware');

const router = express.Router();
router.use(getUserContext)

router.post("/station", createStation);
router.get("/station", getAllStations);
router.get("/station/:stationId", getStationById);

module.exports = router;