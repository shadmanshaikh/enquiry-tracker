import assert from "node:assert/strict";
import { test } from "node:test";
import { analyseEnquiry } from "./ai.ts";
import { checkLogin, createSession, isSession, SESSION_SECONDS } from "./auth.ts";
import { enquirySchema } from "./enquiry.ts";

const ok = (contact: string) =>
  enquirySchema.safeParse({ name: "Ann", contact, message: "Hello there" }).success;

test("contact must be an email or a phone number", () => {
  assert.ok(ok("ann@example.com"));
  assert.ok(ok("+44 (20) 7946-0958"));
  assert.ok(!ok("ann@"));
  assert.ok(!ok("12345"));
  assert.ok(!ok("-------"));
});

const reply = (content: string, status = 200) => {
  globalThis.fetch = async () => Response.json({ choices: [{ message: { content } }] }, { status });
};

test("parses fenced JSON from the model", async () => {
  reply('```json\n{"intent":"booking","draftReply":"Thanks."}\n```');
  assert.deepEqual(await analyseEnquiry("Ann", "Hi"), { intent: "booking", draftReply: "Thanks." });
});

test("throws on bad output or HTTP error", async () => {
  reply("I cannot help");
  await assert.rejects(analyseEnquiry("Ann", "Hi"));
  reply('{"intent":"spam","draftReply":"x"}');
  await assert.rejects(analyseEnquiry("Ann", "Hi"));
  reply("{}", 500);
  await assert.rejects(analyseEnquiry("Ann", "Hi"));
});

test("login and session fail closed, expire and reject tampering", () => {
  delete process.env.ADMIN_USER;
  assert.ok(!checkLogin("undefined", "undefined"));
  assert.ok(!isSession(createSession()));
  Object.assign(process.env, { ADMIN_USER: "a", ADMIN_PASSWORD: "b" });
  assert.ok(checkLogin("a", "b"));
  assert.ok(!checkLogin("a", "x"));
  const token = createSession(0);
  assert.ok(isSession(token, 1));
  assert.ok(!isSession(token, SESSION_SECONDS * 1000 + 1));
  assert.ok(!isSession(token.replace(/^\d+/, "99999999999999"), 1));
  assert.ok(!isSession(undefined));
  process.env.ADMIN_PASSWORD = "changed";
  assert.ok(!isSession(token, 1));
});
