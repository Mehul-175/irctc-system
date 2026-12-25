const express = require('express');
const { createTrain, createRoute, getAllTrains, getTrainById } = require('../controllers/train.controller');
const { getUserContext } = require('../middlewares/getUserContext.middleware');

const router = express.Router();
router.use(getUserContext)

router.post("/train", createTrain);
router.get("/train", getAllTrains);
router.get("/train/:trainId", getTrainById);
router.post("/route", createRoute);

module.exports = router;