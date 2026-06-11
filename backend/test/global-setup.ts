import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

export default async function setup() {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) throw new Error("TEST_DATABASE_URL is not set");

  const url = new URL(testUrl);
  const dbName = url.pathname.replace(/^\//, "");
  url.pathname = "/postgres";

  const admin = new PrismaClient({ datasourceUrl: url.toString() });
  try {
    const existing = await admin.$queryRawUnsafe<unknown[]>(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      dbName,
    );
    if (existing.length === 0) {
      await admin.$executeRawUnsafe(`CREATE DATABASE "${dbName}"`);
    }
  } finally {
    await admin.$disconnect();
  }

  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: testUrl },
    stdio: "inherit",
  });
}
