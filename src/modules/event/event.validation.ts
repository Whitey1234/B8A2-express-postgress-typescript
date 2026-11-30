
import { z } from "zod";

const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.iso.datetime(),
  location: z.string().min(1, "Location is required"),
  total_seats: z.number().int().positive(
    "Total seats must be greater than 0"
  ),
  price: z.number().nonnegative(
    "Price must be 0 or greater"
  ),
});

export const createEventValidation = z.object({
  body: createEventSchema,
});
const updateEventSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  category: z.string().min(1, "Category is required").optional(),
  date: z.iso.datetime().optional(),
  location: z.string().min(1, "Location is required").optional(),
  total_seats: z.number().int().positive("Total seats must be greater than 0").optional(),
  price: z.number().nonnegative("Price must be 0 or greater").optional()
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

export const updateEventValidation = z.object({
  body: updateEventSchema
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export type CreateEventInput = z.infer<typeof createEventSchema>;
