import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { draftArticle } from "@/lib/ai/curator";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(1),
  sourceUrl: z.string().optional(),
  sourceExcerpt: z.string().optional(),
  locale: z.enum(["et", "en"]).default("et"),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { title, sourceUrl, sourceExcerpt, locale } = parsed.data;

  const draft = await draftArticle({
    title,
    sourceUrl: sourceUrl ?? "",
    sourceExcerpt: sourceExcerpt ?? "",
    locale,
  });

  return NextResponse.json({ draft });
}
