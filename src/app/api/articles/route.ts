import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { articles, users } from "@/lib/db/schema";
import { eq, desc, and, like, sql } from "drizzle-orm";
import { auth } from "@/lib/auth/config";
import { z } from "zod";
import crypto from "crypto";
import slugify from "slugify";

const articleSchema = z.object({
  titleEt: z.string().min(1),
  titleEn: z.string().optional(),
  excerptEt: z.string().optional(),
  excerptEn: z.string().optional(),
  bodyEt: z.string().min(1),
  bodyEn: z.string().optional(),
  categorySlug: z.string().min(1),
  type: z.enum(["news", "editorial", "blog"]).default("news"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  imageAlt: z.string().optional(),
  readMinutes: z.number().int().min(1).max(60).optional(),
  sourceUrl: z.string().url().optional().or(z.literal("")),
  sourceName: z.string().optional(),
  status: z.enum(["draft", "ready", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
  featuredPosition: z.enum(["hero", "secondary", "quick"]).optional().nullable(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const type = searchParams.get("type");
  const search = searchParams.get("q");
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);
  const offset = Number(searchParams.get("offset") ?? 0);

  const conditions = [];
  if (status) conditions.push(eq(articles.status, status as "draft" | "ready" | "published" | "archived"));
  if (type) conditions.push(eq(articles.type, type as "news" | "editorial" | "blog"));
  if (search) conditions.push(like(articles.titleEt, `%${search}%`));

  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      type: articles.type,
      titleEt: articles.titleEt,
      excerptEt: articles.excerptEt,
      categorySlug: articles.categorySlug,
      status: articles.status,
      featured: articles.featured,
      featuredPosition: articles.featuredPosition,
      imageUrl: articles.imageUrl,
      readMinutes: articles.readMinutes,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
      authorName: users.name,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(articles.updatedAt))
    .limit(limit)
    .offset(offset);

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const id = crypto.randomUUID();
  const baseSlug = slugify(data.titleEt, { lower: true, strict: true });
  const slug = `${baseSlug}-${id.slice(0, 6)}`;

  const userId = (session.user as { id?: string }).id ?? null;

  await db.insert(articles).values({
    id,
    slug,
    type: data.type,
    titleEt: data.titleEt,
    titleEn: data.titleEn ?? null,
    excerptEt: data.excerptEt ?? null,
    excerptEn: data.excerptEn ?? null,
    bodyEt: data.bodyEt,
    bodyEn: data.bodyEn ?? null,
    categorySlug: data.categorySlug,
    authorId: userId,
    imageUrl: data.imageUrl || null,
    imageAlt: data.imageAlt ?? null,
    readMinutes: data.readMinutes ?? 3,
    sourceUrl: data.sourceUrl || null,
    sourceName: data.sourceName ?? null,
    status: data.status,
    featured: data.featured,
    featuredPosition: data.featuredPosition ?? null,
    publishedAt: data.status === "published" ? new Date() : null,
  });

  return NextResponse.json({ id, slug }, { status: 201 });
}
