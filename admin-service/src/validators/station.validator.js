const { z } = require('zod');

const createStationSchema = z.object({
  name: z.string().trim().min(1),
  code: z.string().trim().min(1).max(10).regex(/^[A-Za-z]+$/, 'Code must contain letters only')
    .transform((v) => v.toUpperCase()),
  city: z.string().trim().min(1),
  state: z.string().trim().min(1),
}).strict();

const listStationsQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().trim().optional(),
}).strict();

module.exports = { createStationSchema, listStationsQuery };