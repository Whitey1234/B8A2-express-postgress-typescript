
import { z } from "zod";


const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),

  email: z
    .string()
    .email("Please provide a valid email"),

  password: z
    .string()
    .min(1, "Password is required"),

  role: z
    .enum(["attendee", "organizer"])
    .optional()
    .default("attendee"),
});


const loginSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email"),

  password: z
    .string()
    .min(1, "Password is required"),
});


export const signupValidation = z.object({
  body: signupSchema,
});

export const loginValidation = z.object({
  body: loginSchema,
});


export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
