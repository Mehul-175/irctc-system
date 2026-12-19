const { z } = require("zod");

const updateProfileSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50)
      .optional(),

    lastName: z
      .string()
      .trim()
      .min(2, "Name must contain at least 2 characters")
      .max(50)
      .optional(),
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

module.exports = { updateProfileSchema };
