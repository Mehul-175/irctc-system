const { z } = require('zod');
const { uuid, timeHHmm } = require('./common.validator');

const seatSchema = z.object({
  seatNumber: z.number().int().positive(),
  seatType: z.enum(['LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER']),
  price: z.number().int().positive(),   // whole rupees
}).strict();

const createTrainSchema = z.object({
  trainNumber: z.string().trim().min(1),
  trainName: z.string().trim().min(1),
  coachName: z.string().trim().min(1).optional(),
  seats: z.array(seatSchema).min(1),
}).strict();


const routeStopSchema = z.object({
  stationId: uuid,
  sequenceNumber: z.number().int().positive(),
  arrivalTime: timeHHmm.nullable().optional(),
  departureTime: timeHHmm.nullable().optional(),
  distanceFromOrigin: z.number().nonnegative().optional(),
}).strict();

const createRouteSchema = z.object({
  trainId: uuid,
  stations: z.array(routeStopSchema).min(2, 'A route needs at least 2 stations'),
}).strict().superRefine((val, ctx) => {
  const stops = val.stations;
  const ids = stops.map((s) => s.stationId);

  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: 'custom', message: 'Same station appears twice in the route' });
  }

  // sort a copy by sequenceNumber, then run the stop checks in route order
  const ordered = [...stops].sort((a, b) => a.sequenceNumber - b.sequenceNumber);

  ordered.forEach((s, i) => {
    if (i === 0 && s.arrivalTime) {
      ctx.addIssue({ code: 'custom', message: 'First station cannot have an arrival time' });
    }
    if (i === ordered.length - 1 && s.departureTime) {
      ctx.addIssue({ code: 'custom', message: 'Last station cannot have a departure time' });
    }
    if (i > 0 && (s.distanceFromOrigin ?? 0) < (ordered[i - 1].distanceFromOrigin ?? 0)) {
      ctx.addIssue({ code: 'custom', message: 'distanceFromOrigin must not decrease along the route' });
    }
  });
});

module.exports = { createTrainSchema, createRouteSchema };