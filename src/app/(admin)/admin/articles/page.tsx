import Link from "next/link";
import { db } from "@/lib/db";
import { articles, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { siteConfig } from "@/config/site";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft:     { label: "Mustand",   color: "bg-gray-100 text-gray-600" },
  ready:     { label: "Valmis",    color: "bg-blue-100 text-blue-700" },
  published: { label: "Avaldatud", color: "bg-green-100 text-green-700" },
  archived:  { label: "Arhiiv",    color: "bg-red-50 text-red-500" },
};

const TYPE_LABELS: Record<string, string> = {
  news:      "Uudis",
  editorial: "Arvamuslugu",
  blog:      "Blogi",
};

export default async function ArticlesPage() {
  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      type: articles.type,
      titleEt: articles.titleEt,
      categorySlug: articles.categorySlug,
      status: articles.status,
      featured: articles.featured,
      featuredPosition: articles.featuredPosition,
      updatedAt: articles.updatedAt,
      authorName: users.name,
    })
    .from(articles)
    .leftJoin(users, eq(articles.authorId, users.id))
    .orderBy(desc(articles.updatedAt))
    .limit(100);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif">Artiklid</h1>
        <Link
          href="/admin/articles/new"
          className="px-4 py-2 bg-[#2D6A4F] text-white text-sm font-medium rounded-lg hover:bg-[#245840] transition-colors"
        >
          + Uus artikkel
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-black/8 overflow-hidden">
        {rows.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <p className="text-lg font-serif mb-2">Artikleid pole veel</p>
            <Link href="/admin/articles/new" className="text-sm text-[#2D6A4F] hover:underline">
              Loo esimene artikkel →
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-black/8">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Pealkiri</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">Tüüp</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 hidden md:table-cell">Kategooria</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Olek</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 hidden lg:table-cell">Uuendatud</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {rows.map((a) => {
                const st = STATUS_LABELS[a.status] ?? STATUS_LABELS.draft;
                const cat = siteConfig.categories.find((c) => c.slug === a.categorySlug);
                return (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {a.featuredPosition === "hero" && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded font-medium">Hero</span>
                        )}
                        <span className="font-medium line-clamp-1">{a.titleEt}</span>
                      </div>
                      {a.authorName && <p className="text-xs text-gray-400 mt-0.5">{a.authorName}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                      {TYPE_LABELS[a.type] ?? a.type}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {cat && (
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: cat.color, color: cat.textColor }}
                        >
                          {cat.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.color}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">
                      {a.updatedAt
                        ? new Date(a.updatedAt).toLocaleDateString("et-EE", { day: "2-digit", month: "short", year: "numeric" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/articles/${a.id}`}
                        className="text-xs text-[#2D6A4F] hover:underline font-medium"
                      >
                        Muuda
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
