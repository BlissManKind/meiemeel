import { db } from "@/lib/db";
import { articles, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { siteConfig } from "@/config/site";

async function getLatestArticles() {
  return db
    .select({
      id: articles.id,
      slug: articles.slug,
      titleEt: articles.titleEt,
      excerptEt: articles.excerptEt,
      categorySlug: articles.categorySlug,
      imageUrl: articles.imageUrl,
      readMinutes: articles.readMinutes,
      featuredPosition: articles.featuredPosition,
      publishedAt: articles.publishedAt,
      authorName: users.name,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt))
    .limit(10);
}

function CategoryPill({ slug }: { slug: string }) {
  const cat = siteConfig.categories.find((c) => c.slug === slug);
  return (
    <span
      className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide"
      style={{ background: cat?.color ?? "#eee", color: cat?.textColor ?? "#333" }}
    >
      {cat?.label ?? slug}
    </span>
  );
}

export default async function HomePage() {
  const items = await getLatestArticles();
  const hero = items.find((a) => a.featuredPosition === "hero") ?? items[0];
  const secondary = items.filter((a) => a.featuredPosition === "secondary" && a.id !== hero?.id).slice(0, 2);
  const quick = items.filter((a) => !["hero", "secondary"].includes(a.featuredPosition ?? "") && a.id !== hero?.id).slice(0, 6);

  return (
    <div className="max-w-[1060px] mx-auto px-6 py-10">

      {/* Hero */}
      {hero && (
        <section className="mb-12">
          <Link href={`/artiklid/${hero.slug}`} className="group block">
            {hero.imageUrl && (
              <img src={hero.imageUrl} alt={hero.titleEt} className="w-full aspect-[21/9] object-cover rounded-2xl mb-6" />
            )}
            <CategoryPill slug={hero.categorySlug} />
            <h1 className="mt-3 text-3xl md:text-4xl font-serif leading-tight group-hover:text-[#2D6A4F] transition-colors">
              {hero.titleEt}
            </h1>
            {hero.excerptEt && <p className="mt-3 text-gray-500 text-lg leading-relaxed max-w-2xl">{hero.excerptEt}</p>}
            <div className="mt-3 flex items-center gap-3 text-sm text-gray-400">
              {hero.authorName && <span>{hero.authorName}</span>}
              {hero.readMinutes && <span>· {hero.readMinutes} min</span>}
            </div>
          </Link>
        </section>
      )}

      {/* In-depth grid */}
      {secondary.length > 0 && (
        <section className="mb-12 grid md:grid-cols-2 gap-6">
          {secondary.map((a) => (
            <Link key={a.id} href={`/artiklid/${a.slug}`} className="group bg-white rounded-2xl border border-black/8 overflow-hidden hover:shadow-md transition-shadow">
              {a.imageUrl && <img src={a.imageUrl} alt={a.titleEt} className="w-full aspect-video object-cover" />}
              <div className="p-5">
                <CategoryPill slug={a.categorySlug} />
                <h2 className="mt-2 text-xl font-semibold leading-snug group-hover:text-[#2D6A4F] transition-colors">{a.titleEt}</h2>
                {a.excerptEt && <p className="mt-2 text-sm text-gray-500 leading-relaxed line-clamp-3">{a.excerptEt}</p>}
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Quick reads */}
      {quick.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Kiire lugemine</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {quick.map((a) => (
              <Link key={a.id} href={`/artiklid/${a.slug}`} className="group bg-white rounded-xl border border-black/8 p-4 hover:shadow-sm transition-shadow">
                <CategoryPill slug={a.categorySlug} />
                <h3 className="mt-2 text-base font-medium leading-snug group-hover:text-[#2D6A4F] transition-colors line-clamp-3">{a.titleEt}</h3>
                {a.readMinutes && <p className="mt-2 text-xs text-gray-400">{a.readMinutes} min</p>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {items.length === 0 && (
        <div className="text-center py-24 text-gray-400">
          <p className="text-lg font-serif">Varsti tuleb head uudiseid.</p>
          <p className="text-sm mt-2">Meie esimene number on teel.</p>
        </div>
      )}
    </div>
  );
}
