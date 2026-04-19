import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import crypto from "crypto";
import { sendEmail } from "@/lib/email/sender";
import { siteConfig } from "@/config/site";

const schema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  locale: z.enum(["et", "en"]).default("et"),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { email, name, locale } = parsed.data;

  const existing = await db.select().from(subscribers).where(eq(subscribers.email, email)).limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ message: "already_subscribed" });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const id = crypto.randomUUID();

  await db.insert(subscribers).values({ id, email, name: name ?? null, locale, token, source: "website" });

  const confirmUrl = `${siteConfig.url}/subscribe/confirm?token=${token}`;

  await sendEmail({
    to: email,
    subject: locale === "et" ? `Kinnita oma tellimine — ${siteConfig.name}` : `Confirm your subscription — ${siteConfig.name}`,
    html: `<p>${locale === "et" ? "Kliki kinnitamiseks" : "Click to confirm"}: <a href="${confirmUrl}">${confirmUrl}</a></p>`,
  }).catch(() => null); // don't fail if email fails

  return NextResponse.json({ message: "confirmation_sent" }, { status: 201 });
}
