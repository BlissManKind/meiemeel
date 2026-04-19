import { sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

// ── Users / Editors ────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  role: text("role", { enum: ["admin", "editor"] }).notNull().default("editor"),
  avatarUrl: text("avatar_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Subscribers ────────────────────────────────────────────────────────────
export const subscribers = sqliteTable("subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  locale: text("locale", { enum: ["et", "en"] }).notNull().default("et"),
  confirmedAt: integer("confirmed_at", { mode: "timestamp" }),
  unsubscribedAt: integer("unsubscribed_at", { mode: "timestamp" }),
  token: text("token").notNull().unique(), // for confirm / unsubscribe links
  source: text("source").default("website"), // website | social | event | import
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Articles ───────────────────────────────────────────────────────────────
export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: ["news", "editorial", "blog"] }).notNull().default("news"),

  // Bilingual content
  titleEt: text("title_et").notNull(),
  titleEn: text("title_en"),
  excerptEt: text("excerpt_et"),
  excerptEn: text("excerpt_en"),
  bodyEt: text("body_et").notNull(), // Markdown
  bodyEn: text("body_en"),           // Markdown

  // Meta
  categorySlug: text("category_slug").notNull(),
  authorId: text("author_id").references(() => users.id),
  imageUrl: text("image_url"),
  imageAlt: text("image_alt"),
  readMinutes: integer("read_minutes").default(3),

  // Source (for curated news)
  sourceUrl: text("source_url"),
  sourceName: text("source_name"),

  // Publishing
  status: text("status", { enum: ["draft", "ready", "published", "archived"] }).notNull().default("draft"),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  featuredPosition: text("featured_position", { enum: ["hero", "secondary", "quick"] }),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Issues (daily newsletter editions) ────────────────────────────────────
export const issues = sqliteTable("issues", {
  id: text("id").primaryKey(),
  number: integer("number").notNull().unique(),
  titleEt: text("title_et"),
  titleEn: text("title_en"),
  sentAt: integer("sent_at", { mode: "timestamp" }),
  status: text("status", { enum: ["building", "ready", "sent"] }).notNull().default("building"),
  recipientCount: integer("recipient_count").default(0),
  openCount: integer("open_count").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Issue ↔ Article join ───────────────────────────────────────────────────
export const issueArticles = sqliteTable("issue_articles", {
  issueId: text("issue_id").notNull().references(() => issues.id),
  articleId: text("article_id").notNull().references(() => articles.id),
  position: integer("position").notNull().default(0),
});

// ── News sources (for RSS aggregation) ────────────────────────────────────
export const newsSources = sqliteTable("news_sources", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull().unique(),      // RSS feed URL
  siteUrl: text("site_url"),
  locale: text("locale").default("en"),
  category: text("category"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  lastFetchedAt: integer("last_fetched_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── News candidates (raw fetched items for curation) ──────────────────────
export const newsCandidates = sqliteTable("news_candidates", {
  id: text("id").primaryKey(),
  sourceId: text("source_id").references(() => newsSources.id),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  url: text("url").notNull().unique(),
  imageUrl: text("image_url"),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  aiScore: real("ai_score"),        // 0-1 positivity/relevance score
  aiSummaryEt: text("ai_summary_et"),
  aiSummaryEn: text("ai_summary_en"),
  status: text("status", { enum: ["pending", "approved", "rejected", "drafted"] }).notNull().default("pending"),
  fetchedAt: integer("fetched_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Social posts ───────────────────────────────────────────────────────────
export const socialPosts = sqliteTable("social_posts", {
  id: text("id").primaryKey(),
  articleId: text("article_id").references(() => articles.id),
  platform: text("platform", { enum: ["facebook", "instagram", "twitter", "linkedin"] }).notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  scheduledAt: integer("scheduled_at", { mode: "timestamp" }),
  postedAt: integer("posted_at", { mode: "timestamp" }),
  externalId: text("external_id"), // platform's post ID
  status: text("status", { enum: ["draft", "scheduled", "posted", "failed"] }).notNull().default("draft"),
  errorMessage: text("error_message"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

// ── Email sends log ────────────────────────────────────────────────────────
export const emailLogs = sqliteTable("email_logs", {
  id: text("id").primaryKey(),
  issueId: text("issue_id").references(() => issues.id),
  subscriberId: text("subscriber_id").references(() => subscribers.id),
  sentAt: integer("sent_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  openedAt: integer("opened_at", { mode: "timestamp" }),
  error: text("error"),
});
