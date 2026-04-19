import { db } from "@/lib/db";
import { articles, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import Link from "next/link";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getArticle(slug: string) {
  const [article] = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      type: articles.type,
      titleEt: articles.titleEt,
      titleEn: articles.titleEn,
      excerptEt: articles.excerptEt,
      excerptEn: articles.excerptEn,
      bodyEt: articles.bodyEt,
      bodyEn: articles.bodyEn,
      categorySlug: articles.categorySlug,
      imageUrl: articles.imageUrl,
      imageAlt: articles.imageAlt,
      readMinutes: articles.readMinutes,
      sourceUrl: articles.sourceUrl,
      sourceName: articles.sourceName,
      publishedAt: articles.publishedAt,
      authorName: users.name,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .where(eq(articles.slug, slug))
    .limit(1);

  return article;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};

  return {
    title: article.titleEt,
    description: article.excerptEt ?? undefined,
    openGraph: {
      title: article.titleEt,
      description: article.excerptEt ?? undefined,
      images: article.imageUrl ? [{ url: article.imageUrl }] : [],
      type: "article",
      publishedTime: article.publishedAt?.toISOString(),
    },
  };
}

// Minimal markdown → HTML (no heavy dep; a proper library like marked can replace this)
function simpleMarkdown(md: string): string {
  return md
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#2D6A4F] underline underline-offset-2">$1</a>')
    .replace(/\n\n/g, "</p><p>")
    .replace(/^/, "<p>")
    .replace(/$/, "</p>");
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article || article.type === undefined) notFound();

  const cat = siteConfig.categories.find((c) => c.slug === article.categorySlug);
  const TYPE_LABEL: Record<string, string> = {
    editorial: "Arvamuslugu",
    blog: "Blogi",
    news: "Uudis",
  };

  return (
    <article className="max-w-[720px] mx-auto px-6 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link href="/" className="hover:text-gray-700">Avaleht</Link>
        <span>/</span>
        {cat && (
          <Link href={`/teema/${cat.slug}`} className="hover:text-gray-700">{cat.label}</Link>
        )}
      </nav>

      {/* Meta */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        {cat && (
          <span
            className="text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wide"
            style={{ background: cat.color, color: cat.textColor }}
          >
            {cat.label}
          </span>
        )}
        {article.type !== "news" && (
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 uppercase tracking-wide">
            {TYPE_LABEL[article.type]}
          </span>
        )}
      </div>

      {/* Title */}
      <h1 className="font-serif text-3xl md:text-4xl leading-tight mb-4">{article.titleEt}</h1>

      {article.excerptEt && (
        <p className="text-lg text-gray-500 leading-relaxed mb-6">{article.excerptEt}</p>
      )}

      {/* Byline */}
      <div className="flex items-center gap-3 text-sm text-gray-400 mb-8 pb-8 border-b border-black/8">
        {article.authorName && <span>{article.authorName}</span>}
        {article.publishedAt && (
          <span>
            {new Date(article.publishedAt).toLocaleDateString("et-EE", {
              year: "numeric", month: "long", day: "numeric",
            })}
          </span>
        )}
        {article.readMinutes && <span>· {article.readMinutes} min</span>}
      </div>

      {/* Hero image */}
      {article.imageUrl && (
        <img
          src={article.imageUrl}
          alt={article.imageAlt ?? article.titleEt}
          className="w-full rounded-2xl mb-8 aspect-video object-cover"
        />
      )}

      {/* Body */}
      <div
        className="prose prose-lg max-w-none prose-headings:font-serif prose-a:text-[#2D6A4F] prose-a:no-underline hover:prose-a:underline"
        dangerouslySetInnerHTML={{ __html: simpleMarkdown(article.bodyEt ?? "") }}
      />

      {/* Source attribution */}
      {article.sourceUrl && (
        <div className="mt-10 pt-6 border-t border-black/8">
          <p className="text-sm text-gray-400">
            Allikas:{" "}
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2D6A4F] hover:underline"
            >
              {article.sourceName ?? article.sourceUrl}
            </a>
          </p>
        </div>
      )}
    </article>
  );
}
