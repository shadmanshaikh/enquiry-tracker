"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkLogin, createSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/auth";
import { withinLimit } from "@/lib/rate-limit";

const loginSchema = z.object({ username: z.string().min(1).max(200), password: z.string().min(1).max(200) });

export type LoginState = { error?: string; username?: string };

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  if (!(await withinLimit("login", 10, 15))) return { error: "Too many attempts. Try again in 15 minutes.", username };
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || !checkLogin(parsed.data.username, parsed.data.password)) {
    return { error: "Wrong username or password.", username };
  }
  (await cookies()).set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
