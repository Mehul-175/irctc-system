const {BadRequestError} = require('../utils/error');
const scheduleService = require('../services/schedule.service');
const parse = require('../validators/parse');
const { createScheduleSchema } = require('../validators/schedule.validator');

exports.createSchedule = async (req, res) => {
     const body = parse(createScheduleSchema, req.body);
     const schedule = await scheduleService.createSchedule(body);
     return res.status(201).json({
          success: true,
          message: "Train Schedule created successfully",
          data: schedule
     })
}

exports.cancelSchedule = async(req, res) =>{
     const {scheduleId} = req.params;
     if(!scheduleId){
          throw new BadRequestError("ScheduleId is missing");
     }

     const schedule = await scheduleService.cancelSchedule(scheduleId);
     return res.status(200).json({
          success: true,
          message: "Schedule cancelled",
          data: schedule
     })
}

exports.getAllSchedules = async(req, res) =>{
     const schedules = await scheduleService.getAllSchedules(req.query);
     res.status(200).json({ success: true, data: schedules });
}