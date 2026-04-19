import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth/config";
import { z } from "zod";

const updateSchema = z.object({
  titleEt: z.string().min(1).optional(),
  titleEn: z.string().optional().nullable(),
  excerptEt: z.string().optional().nullable(),
  excerptEn: z.string().optional().nullable(),
  bodyEt: z.string().min(1).optional(),
  bodyEn: z.string().optional().nullable(),
  categorySlug: z.string().optional(),
  type: z.enum(["news", "editorial", "blog"]).optional(),
  imageUrl: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  readMinutes: z.number().int().min(1).max(60).optional(),
  sourceUrl: z.string().optional().nullable(),
  sourceName: z.string().optional().nullable(),
  status: z.enum(["draft", "ready", "published", "archived"]).optional(),
  featured: z.boolean().optional(),
  featuredPosition: z.enum(["hero", "secondary", "quick"]).optional().nullable(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [article] = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  if (!article) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(article);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const updates: Record<string, unknown> = { ...data, updatedAt: new Date() };

  if (data.status === "published") {
    const [existing] = await db.select({ publishedAt: articles.publishedAt }).from(articles).where(eq(articles.id, id)).limit(1);
    if (!existing?.publishedAt) updates.publishedAt = new Date();
  }

  await db.update(articles).set(updates).where(eq(articles.id, id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.update(articles).set({ status: "archived", updatedAt: new Date() }).where(eq(articles.id, id));
  return NextResponse.json({ ok: true });
}
