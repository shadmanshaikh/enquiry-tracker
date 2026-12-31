import { z } from "zod";

// UAE mobile (05x) or landline (02, 03, 04, 06, 07, 09), with or without +971, 00971 or the leading 0.
const UAE = /^(?:(?:\+|00)?971)?0?(?:5\d{8}|[234679]\d{7})$/;
// Any other country needs its code: + or 00, then 7 to 15 digits.
const INTERNATIONAL = /^(?:\+|00)(?!971)[1-9]\d{6,14}$/;

const isPhone = (value: string) => {
  const number = value.replace(/[\s().-]/g, "");
  return UAE.test(number) || INTERNATIONAL.test(number);
};

export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Name is too long."),
  contact: z
    .string()
    // Arabic keyboards type ٠-٩; store them as 0-9.
    .overwrite((v) => v.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)))
    .trim()
    .max(200, "That is too long.")
    .refine((v) => z.email().safeParse(v).success || isPhone(v), "Enter a valid email or phone number."),
  message: z
    .string()
    // Forms submit a newline as \r\n, but the textarea's maxLength counts it as one character.
    .overwrite((v) => v.replace(/\r\n/g, "\n"))
    .trim()
    .min(5, "Message is too short.")
    .max(2000, "Keep the message under 2000 characters."),
});
