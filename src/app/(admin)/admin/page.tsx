import { db } from "@/lib/db";
import { articles, subscribers, issues, newsCandidates } from "@/lib/db/schema";
import { eq, count, gte, sql } from "drizzle-orm";

async function getStats() {
  const [totalSubs] = await db.select({ count: count() }).from(subscribers).where(eq(subscribers.unsubscribedAt, null as never));
  const [pendingArticles] = await db.select({ count: count() }).from(articles).where(eq(articles.status, "draft"));
  const [pendingNews] = await db.select({ count: count() }).from(newsCandidates).where(eq(newsCandidates.status, "pending"));
  const [lastIssue] = await db.select().from(issues).orderBy(sql`${issues.number} desc`).limit(1);

  return {
    subscribers: totalSubs.count,
    pendingArticles: pendingArticles.count,
    pendingNews: pendingNews.count,
    lastIssueNumber: lastIssue?.number ?? 0,
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const cards = [
    { label: "Tellijad", value: stats.subscribers, href: "/admin/subscribers", color: "bg-blue-50 text-blue-700" },
    { label: "Mustandid", value: stats.pendingArticles, href: "/admin/articles", color: "bg-amber-50 text-amber-700" },
    { label: "Uued uudised", value: stats.pendingNews, href: "/admin/news-feed", color: "bg-green-50 text-green-700" },
    { label: "Viimane number", value: `#${stats.lastIssueNumber}`, href: "/admin/issues", color: "bg-purple-50 text-purple-700" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-serif mb-6">Töölaud</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(({ label, value, href, color }) => (
          <a key={label} href={href} className="bg-white rounded-xl border border-black/8 p-5 hover:shadow-sm transition-shadow">
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className={`text-3xl font-semibold rounded-lg inline-block`}>{value}</p>
          </a>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-black/8 p-5">
          <h2 className="font-medium mb-4">Kiirtoimingud</h2>
          <div className="space-y-2">
            <a href="/admin/articles/new" className="flex items-center gap-2 text-sm text-[#2D6A4F] hover:underline">→ Kirjuta uus artikkel</a>
            <a href="/admin/news-feed" className="flex items-center gap-2 text-sm text-[#2D6A4F] hover:underline">→ Kureerige tänased uudised</a>
            <a href="/admin/issues/new" className="flex items-center gap-2 text-sm text-[#2D6A4F] hover:underline">→ Loo uus number</a>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-black/8 p-5">
          <h2 className="font-medium mb-4">Täna</h2>
          <p className="text-sm text-gray-500">
            {new Date().toLocaleDateString("et-EE", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>
    </div>
  );
}
