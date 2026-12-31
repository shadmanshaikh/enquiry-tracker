import { z } from "zod";

const isPhone = (value: string) =>
  /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""));

export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Name is too long."),
  contact: z
    .string()
    .trim()
    .max(200, "That is too long.")
    .refine((v) => z.email().safeParse(v).success || isPhone(v), "Enter a valid email or phone number."),
  message: z
    .string()
    .trim()
    .min(5, "Message is too short.")
    .max(2000, "Keep the message under 2000 characters."),
});
