# Newsletter Platform — Product Specification

> **Template name:** Newsletter Platform Pro  
> **Built on:** Meie Meel (meiemeel.ee) — a live, production newsletter  
> **Version:** 1.0.0  
> **License:** MIT (free to use, modify, and resell)

---

## What This Is

A complete, self-hosted newsletter platform built with Next.js 15. Everything a solo editor or small team needs to run a professional newsletter: write articles, curate news with AI, send to subscribers, and auto-post to social media — from one custom admin panel. No Substack, no Mailchimp, no monthly SaaS fees.

Built and battle-tested as the foundation of **Meie Meel**, an Estonian bilingual positive news newsletter.

---

## Who It's For

- Journalists and writers launching an independent newsletter
- Media startups wanting full data ownership
- Developers building a newsletter product for a client
- Anyone who wants Substack-quality features without Substack's lock-in

---

## Core Features

### Content Management
- **Article editor** — write in markdown with live preview, bilingual (two languages side by side)
- **Three content types** — News (curated), Editorial (opinion), Blog (longform)
- **Featured positions** — promote any article to Hero, Secondary, or Quick Read on the homepage
- **Blog → News promotion** — any blog post can become the front-page headline
- **Draft / Ready / Published / Archived** workflow

### AI-Powered News Curation
- **RSS aggregation** — 15+ pre-configured positive news sources, fully extensible
- **Claude AI scoring** — every incoming article gets a 0–1 positivity/relevance score automatically
- **AI article drafting** — one click generates a full article draft from a news candidate
- **Curation inbox** — editor reviews scored candidates, approves, rejects, or drafts

### Email Newsletter
- **Self-hosted** — sends via your own SMTP, no subscriber data ever leaves your server
- **Bilingual templates** — sends ET or EN version based on subscriber preference
- **Double opt-in** — confirmation email before adding to list
- **One-click unsubscribe** — List-Unsubscribe header compliant
- **Issue builder** — drag articles into an issue, preview the email, send to all confirmed subscribers
- **Open tracking** — pixel-based, privacy-respecting

### Social Media Automation
- **Twitter / X** — posts article headline + link on publish
- **Facebook Pages** — posts to your page automatically
- **LinkedIn** — posts to company page
- **Scheduler** — set a time, post goes out automatically
- **Draft mode** — review the generated post text before it goes live

### Subscriber Management
- Confirmed subscriber list with source tracking (website, social, event, import)
- Locale preference per subscriber (ET / EN)
- Export to CSV
- Manual add / remove
- Unsubscribe handling

### Public Site
- **SEO-first** — every article and issue is a fully indexed, server-rendered page
- **Archive** — all past issues browsable and searchable
- **Category pages** — filter by topic
- **Bilingual** — readers switch language; URL stays the same
- **Responsive** — mobile, tablet, desktop

### Admin Panel
- Secure login (email + password, JWT session)
- **Multi-editor** — admin and editor roles
- Dashboard with live stats (subscribers, pending drafts, new news candidates, last issue)
- All features accessible without touching code

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 |
| Database | SQLite via better-sqlite3 + Drizzle ORM |
| Auth | NextAuth v5 (credentials, JWT) |
| Email | Nodemailer (bring your own SMTP) |
| AI | Anthropic Claude (Haiku for scoring, Sonnet for drafting) |
| Social | Twitter API v2, Facebook Graph API, LinkedIn UGC API |
| News | rss-parser (custom source list) |

---

## Requirements

| Requirement | Minimum |
|---|---|
| Node.js | 20+ |
| Server RAM | 512 MB |
| Disk | 1 GB (grows with DB + images) |
| SMTP | Any SMTP provider or your domain's mail server |
| Anthropic API | Free tier sufficient for < 500 articles/month |

**Recommended hosting:** Hetzner VPS CX22 (~€4/month), Ubuntu 24.04, Node.js + PM2 + Nginx.

---

## Customization — Template Buyers

Rebrand the entire platform by editing **two files only**:

### 1. `.env.local`
```env
NEXT_PUBLIC_SITE_NAME="Your Newsletter Name"
NEXT_PUBLIC_SITE_TAGLINE="Your tagline"
NEXT_PUBLIC_DOMAIN="yournewsletter.com"
NEXT_PUBLIC_COLOR_ACCENT="#2D6A4F"   # your brand color
SMTP_HOST="mail.yourdomain.com"
ANTHROPIC_API_KEY="sk-ant-..."
# ... social API keys
```

### 2. `src/config/site.ts`
- Edit category names and colors
- Set social profile URLs
- Adjust newsletter send time and timezone
- Configure monetization links (shop, donations)

Everything else — components, pages, API routes, database — works without modification.

---

## Database Schema

| Table | Purpose |
|---|---|
| `users` | Editors with roles (admin / editor) |
| `subscribers` | Email list with locale + confirmation status |
| `articles` | All content (news, editorial, blog) — bilingual |
| `issues` | Daily newsletter editions |
| `issue_articles` | Which articles go in which issue |
| `news_sources` | RSS feed sources |
| `news_candidates` | Raw fetched news items with AI scores |
| `social_posts` | Scheduled/sent social media posts |
| `email_logs` | Send history with open tracking |

---

## Setup Guide (5 steps)

```bash
# 1. Clone
git clone https://github.com/BlissManKind/meiemeel.git my-newsletter
cd my-newsletter && npm install

# 2. Configure
cp .env.example .env.local
nano .env.local   # fill in your values

# 3. Database
npm run db:generate
npm run db:migrate
npm run db:seed   # creates admin user + default news sources

# 4. Develop
npm run dev
# http://localhost:3000       → public site
# http://localhost:3000/admin → admin panel

# 5. Deploy
npm run build && npm start
```

---

## File Structure

```
src/
  app/
    (public)/          # Public newsletter site
      page.tsx         # Homepage — latest issue
      artiklid/[slug]/ # Individual article pages
      arhiiv/          # Issue archive
      blogi/           # Blog section
    (admin)/admin/     # Password-protected admin panel
      page.tsx         # Dashboard
      articles/        # Article management + editor
      news-feed/       # AI-curated news inbox
      issues/          # Issue builder
      subscribers/     # Email list
      social/          # Social post manager
      settings/        # Site settings
    api/               # REST API routes
  config/
    site.ts            # ← Template buyers edit this
  lib/
    db/                # Schema, migrations, seed
    email/             # Nodemailer + HTML templates
    ai/                # Claude integration
    news/              # RSS aggregator
    social/            # Platform posting
  components/
    public/            # Public site components
    admin/             # Admin UI components
```

---

## Roadmap

### v1.1
- [ ] Rich text editor (TipTap) as alternative to markdown
- [ ] Image upload (local storage or S3-compatible)
- [ ] Stripe integration for paid subscriptions + donations

### v1.2
- [ ] Analytics dashboard (open rate, click rate, subscriber growth)
- [ ] A/B subject line testing
- [ ] Referral tracking

### v2.0
- [ ] Multi-tenant (run multiple newsletters from one instance)
- [ ] White-label reseller mode

---

## Changelog

### v1.0.0 — 2026-04-19
- Initial release
- Full article editor with bilingual support
- AI news curation pipeline
- Self-hosted email sending
- Social media automation
- Custom admin panel
- SQLite database — zero infrastructure cost
