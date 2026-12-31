import { headers } from "next/headers";
import { db } from "./db";

// Records an attempt and says whether this visitor is still within the limit.
export async function withinLimit(action: string, limit: number, minutes: number) {
  // Vercel sets x-forwarded-for itself; behind another host, check that the proxy overwrites it.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const key = `${action}:${ip}`;
  const since = new Date(Date.now() - minutes * 60_000);
  // Insert before counting, so simultaneous requests cannot all slip under the limit.
  const { id } = await db.hit.create({ data: { key } });
  const count = await db.hit.count({ where: { key, createdAt: { gte: since } } });
  await db.hit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60_000) } } });
  if (count <= limit) return true;
  // Blocked attempts do not count, so retrying never extends the block.
  await db.hit.deleteMany({ where: { id } });
  return false;
}
