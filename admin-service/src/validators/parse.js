// validators/parse.js
const { BadRequestError } = require('../utils/error');

module.exports = (schema, data) => {
  const result = schema.safeParse(data);
  if (!result.success) throw new BadRequestError(result.error.issues[0].message);
  return result.data;
};