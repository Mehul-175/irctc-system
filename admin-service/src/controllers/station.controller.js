const { BadRequestError } = require('../utils/error')
const stationService = require('../services/station.service');
const parse = require('../validators/parse');
const { createStationSchema, listStationsQuery } = require('../validators/station.validator');


exports.createStation = async (req, res) => {
     const body = parse(createStationSchema, req.body);
     const station = await stationService.createStation(body);

     res.status(201).json({
          success: true,
          message: 'Station Created Successfully',
          data: station
     })
}


exports.getAllStations = async (req, res) => {
     const { page, limit, search } = parse(listStationsQuery, req.query);

     const result = await stationService.getAllStations(page, limit, search);

     res.status(200).json({
          success: true,
          data: result.stations,
          pagination: {
               page,
               limit,
               total: result.total,
               totalPages: Math.ceil(result.total / limit)
          }
     });
}

exports.getStationById = async (req, res) => {
     const { stationId } = req.params;
     if(!stationId){
          throw new BadRequestError("Station Id is missing");
     }
     const station = await stationService.getStationById(stationId);

     res.status(200).json({
          success: true,
          data: station
     });
}

