import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "session";
export const SESSION_SECONDS = 8 * 60 * 60;

// shortcut: one account and stateless sessions keyed by the password, so a single session
// cannot be revoked. Move to a users table and a sessions table for more than one admin.
const sign = (value: string) =>
  createHmac("sha256", `${process.env.ADMIN_USER}:${process.env.ADMIN_PASSWORD}`).update(value).digest("base64url");

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Every check fails closed when the credentials are not configured.
const configured = () => Boolean(process.env.ADMIN_USER && process.env.ADMIN_PASSWORD);

export function checkLogin(username: string, password: string) {
  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  return configured() && same(sign(JSON.stringify([username, password])), sign(JSON.stringify([ADMIN_USER, ADMIN_PASSWORD])));
}

export function createSession(now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
}

export function isSession(token: string | undefined, now = Date.now()) {
  const [expires, signature] = (token ?? "").split(".");
  return configured() && Boolean(signature) && same(signature, sign(expires)) && Number(expires) > now;
}
