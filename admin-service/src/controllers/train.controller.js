const { BadRequestError } = require("../utils/error");
const trainService = require("../services/train.service");
const { createTrainSchema, createRouteSchema } = require("../validators/train.validator");
const parse = require("../validators/parse");

exports.createTrain = async (req, res) => {
  const body = parse(createTrainSchema, req.body);
const train = await trainService.createTrain(body);
  return res.status(201).json({
    success: true,
    message: "Train added successfully",
    data: train,
  });
};

exports.createRoute = async (req, res) => {
  const body = parse(createRouteSchema, req.body);
  const route = await trainService.createRoute(body);
  return res.status(201).json({
    success: true,
    message: "Route Created",
    data: route,
  });
};

exports.getAllTrains = async (req, res) => {
  const trains = await trainService.getAllTrains();
  return res.status(200).json({
    success: true,
    data: trains,
  });
};

exports.getTrainById = async (req, res) => {
  const { trainId } = req.params;
  if (!trainId) {
    throw new BadRequestError("Train Id is missing");
  }
  const train = await trainService.getTrainById(trainId);
  return res.status(200).json({
    success: true,
    data: train,
  });
};
