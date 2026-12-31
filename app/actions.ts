"use server";

import { after } from "next/server";
import { z } from "zod";
import { analyseEnquiry } from "@/lib/ai";
import { db } from "@/lib/db";
import { enquirySchema } from "@/lib/enquiry";
import { withinLimit } from "@/lib/rate-limit";

export type FormState = {
  sent?: boolean;
  error?: string;
  errors?: Partial<Record<"name" | "contact" | "message", string[]>>;
  values?: Record<string, string>;
};

export async function submitEnquiry(_: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = enquirySchema.safeParse(values);
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors, values };

  let id: number;
  try {
    // Every saved enquiry costs an AI call.
    if (!(await withinLimit("enquiry", 5, 10))) return { error: "Too many enquiries. Please try again in a few minutes.", values };
    ({ id } = await db.enquiry.create({ data: parsed.data, select: { id: true } }));
  } catch (error) {
    console.error("Saving enquiry failed", error);
    return { error: "Something went wrong. Please try again.", values };
  }

  // Runs after the response is sent: the visitor never waits on, or sees, the AI call.
  // shortcut: best-effort with no retry, move to a queue if drafts must not be lost.
  after(async () => {
    try {
      const data = await analyseEnquiry(parsed.data.name, parsed.data.message);
      await db.enquiry.update({ where: { id }, data });
    } catch (error) {
      console.error(`AI step failed for enquiry ${id}`, error);
    }
  });

  return { sent: true };
}
