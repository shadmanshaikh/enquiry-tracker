import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  // Empty fallback lets `prisma generate` run before a database exists.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
