const { z } = require('zod');
const { uuid } = require('./common.validator');

const createScheduleSchema = z.object({
  trainId: uuid,
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
}).strict();

module.exports = { createScheduleSchema };