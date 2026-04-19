# Meie Meel — Newsletter Platform

> A full-featured, self-hosted newsletter platform built with Next.js, SQLite, and Claude AI.
> Designed for **Meie Meel** (meiemeel.ee) and sold as a marketplace template.

## Features

- **Bilingual** — Estonian + English side by side
- **Custom admin panel** — write, curate, schedule, and publish
- **AI-powered news curation** — RSS aggregation + Claude AI scoring
- **Self-hosted email** — Nodemailer, zero third-party data storage
- **Social media automation** — Twitter/X, Facebook, LinkedIn
- **SEO-first** — every issue and article is a public, indexed page
- **Template-ready** — rebrand entirely via `.env` + `src/config/site.ts`
- **Multi-editor** — admin + editor roles

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) | SSR + API routes + SEO |
| Database | SQLite (better-sqlite3 + Drizzle ORM) | Zero cost, self-hosted |
| Auth | NextAuth v5 | Session-based, credentials |
| Email | Nodemailer | Full SMTP control, no third-party storage |
| AI | Claude (Anthropic) | News scoring + article drafting |
| Styling | Tailwind CSS | Rapid UI development |
| Hosting | VPS (Hetzner/DigitalOcean) or Vercel + Turso | Flexible |

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/BlissManKind/meiemeel.git
cd meiemeel
npm install

# 2. Configure
cp .env.example .env.local
# Edit .env.local with your values

# 3. Set up database
npm run db:generate
npm run db:migrate
npm run db:seed

# 4. Start
npm run dev
# → http://localhost:3000        (public site)
# → http://localhost:3000/admin  (admin panel)
```

## Template Customization

Buyers only need to change two files:

1. **`.env.local`** — site name, domain, colors, SMTP, API keys
2. **`src/config/site.ts`** — categories, social links, newsletter settings

## Deployment

Recommended: **Hetzner VPS** (€4/month) with:
- Node.js + PM2
- Nginx reverse proxy
- Let's Encrypt SSL
- Automated daily backups of `./data/meiemeel.db`

## Roadmap

- [ ] Article editor (rich text / markdown)
- [ ] News feed curation UI
- [ ] Issue builder + preview
- [ ] Email send queue
- [ ] Social post scheduler
- [ ] Subscriber analytics
- [ ] Archive pages
- [ ] Stripe donations / subscriptions

## License

MIT — free to use, modify, and sell as a template.
