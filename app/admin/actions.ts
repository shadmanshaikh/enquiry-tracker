"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import { analyseEnquiry } from "@/lib/ai";
import { isSession, SESSION_COOKIE } from "@/lib/auth";
import { db } from "@/lib/db";

export async function generateReply(id: number): Promise<{ draft: string } | { error: string }> {
  // A server action can be posted to any path, so proxy.ts alone does not protect it.
  if (!isSession((await cookies()).get(SESSION_COOKIE)?.value)) return { error: "Not signed in." };

  try {
    const enquiry = await db.enquiry.findUniqueOrThrow({ where: { id: z.int().positive().parse(id) } });
    const data = await analyseEnquiry(enquiry.name, enquiry.message);
    await db.enquiry.update({ where: { id: enquiry.id }, data });
    revalidatePath("/admin");
    return { draft: data.draftReply };
  } catch (error) {
    console.error(`Generating a reply for enquiry ${id} failed`, error);
    return { error: "Could not write a reply. Please try again." };
  }
}
