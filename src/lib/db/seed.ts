/**
 * Seed script — run with: npm run db:seed
 * Creates the first admin user and default news sources.
 */
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { DEFAULT_SOURCES } from "../news/sources";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import path from "path";
import fs from "fs";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const sqlite = new Database(path.join(dbDir, "meiemeel.db"));
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("🌱 Seeding database...");

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@meiemeel.ee";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "changeme123";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await db.insert(schema.users).values({
    id: crypto.randomUUID(),
    name: "Admin",
    email: adminEmail,
    passwordHash,
    role: "admin",
  }).onConflictDoNothing();

  console.log(`✅ Admin user: ${adminEmail} / ${adminPassword}`);

  // News sources
  for (const source of DEFAULT_SOURCES) {
    await db.insert(schema.newsSources).values({
      id: crypto.createHash("sha256").update(source.url).digest("hex").slice(0, 16),
      name: source.name,
      url: source.url,
      locale: source.locale,
      category: source.category,
      active: true,
    }).onConflictDoNothing();
  }

  console.log(`✅ ${DEFAULT_SOURCES.length} news sources added`);
  console.log("🎉 Done! Run: npm run dev");
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
