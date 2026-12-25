const { z } = require('zod');

const uuid = z.uuid();
const timeHHmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:mm');

module.exports = { uuid, timeHHmm };