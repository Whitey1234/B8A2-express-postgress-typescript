import { z } from "zod";

const createBookingSchema = z.object({
  event_id: z.number().int().positive("Event ID must be a positive integer"),
  tickets_booked: z.number().int().positive("Tickets booked must be at least 1")
}).strict();

export const createBookingValidation = z.object({
  body: createBookingSchema
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;