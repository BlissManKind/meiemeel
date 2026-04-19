import Parser from "rss-parser";
import { db } from "@/lib/db";
import { newsSources, newsCandidates } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";
import { scoreCandidate } from "@/lib/ai/curator";
import crypto from "crypto";

const parser = new Parser({ timeout: 10000 });

export async function fetchAllSources() {
  const sources = await db.select().from(newsSources).where(eq(newsSources.active, true));
  const results = await Promise.allSettled(sources.map(fetchSource));
  return results;
}

async function fetchSource(source: typeof newsSources.$inferSelect) {
  const feed = await parser.parseURL(source.url);
  let added = 0;

  for (const item of feed.items.slice(0, 20)) {
    if (!item.link || !item.title) continue;

    const id = crypto.createHash("sha256").update(item.link).digest("hex").slice(0, 16);

    // Skip already known URLs
    const existing = await db
      .select({ id: newsCandidates.id })
      .from(newsCandidates)
      .where(eq(newsCandidates.url, item.link))
      .limit(1);

    if (existing.length > 0) continue;

    // AI scoring (async, non-blocking)
    const aiResult = await scoreCandidate({ title: item.title, excerpt: item.contentSnippet ?? "" }).catch(() => null);

    await db.insert(newsCandidates).values({
      id,
      sourceId: source.id,
      title: item.title,
      excerpt: item.contentSnippet?.slice(0, 500) ?? null,
      url: item.link,
      imageUrl: (item as { enclosure?: { url?: string } }).enclosure?.url ?? null,
      publishedAt: item.pubDate ? new Date(item.pubDate) : null,
      aiScore: aiResult?.score ?? null,
      aiSummaryEt: aiResult?.summaryEt ?? null,
      aiSummaryEn: aiResult?.summaryEn ?? null,
      status: "pending",
    }).onConflictDoNothing();

    added++;
  }

  await db.update(newsSources).set({ lastFetchedAt: new Date() }).where(eq(newsSources.id, source.id));
  return { source: source.name, added };
}
