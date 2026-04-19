/**
 * SITE CONFIGURATION — The single source of truth for all branding.
 * When selling this as a template: buyers only need to edit this file + .env
 */

export const siteConfig = {
  // ── Brand ──────────────────────────────────────────────────────────────
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "Meie Meel",
  tagline: process.env.NEXT_PUBLIC_SITE_TAGLINE ?? "Positiivsed uudised, iga päev",
  taglineEn: process.env.NEXT_PUBLIC_SITE_TAGLINE_EN ?? "Positive news, every day",
  description:
    "Igapäevased kureeritud positiivsed uudised progressist, headusest ja muutustest kogu maailmast.",
  descriptionEn:
    "Daily curated positive news about progress, goodness, and change from around the world.",
  domain: process.env.NEXT_PUBLIC_DOMAIN ?? "meiemeel.ee",
  url: process.env.NEXT_PUBLIC_URL ?? "https://meiemeel.ee",
  locale: "et",
  locales: ["et", "en"] as const,

  // ── Visual identity ────────────────────────────────────────────────────
  theme: {
    colorAccent: process.env.NEXT_PUBLIC_COLOR_ACCENT ?? "#2D6A4F",
    colorAccentBg: process.env.NEXT_PUBLIC_COLOR_ACCENT_BG ?? "#E8F5EE",
    colorBg: "#FAFAF7",
    colorSurface: "#FFFFFF",
    colorInk: "#1A1A18",
    fontDisplay: "'Instrument Serif', Georgia, serif",
    fontBody: "'DM Sans', system-ui, sans-serif",
  },

  // ── Categories (translatable) ──────────────────────────────────────────
  categories: [
    { slug: "tehnoloogia", label: "Tehnoloogia", labelEn: "Technology", color: "#E8F0FE", textColor: "#1A3A6B" },
    { slug: "keskkond",    label: "Keskkond",    labelEn: "Environment", color: "#E8F5EE", textColor: "#1B4332" },
    { slug: "tervis",      label: "Tervis",      labelEn: "Health",      color: "#FDE8E8", textColor: "#7C2D12" },
    { slug: "kogukond",    label: "Kogukond",    labelEn: "Community",   color: "#E8EDFA", textColor: "#1E3A5F" },
    { slug: "teadus",      label: "Teadus",      labelEn: "Science",     color: "#FEF3E2", textColor: "#7C4A03" },
    { slug: "haridus",     label: "Haridus",     labelEn: "Education",   color: "#F0EAF8", textColor: "#4A1E7C" },
    { slug: "majandus",    label: "Majandus",    labelEn: "Economy",     color: "#E8F4FD", textColor: "#1E4A6B" },
    { slug: "kultuur",     label: "Kultuur",     labelEn: "Culture",     color: "#FEF0E2", textColor: "#7C3A03" },
  ],

  // ── Newsletter ─────────────────────────────────────────────────────────
  newsletter: {
    fromName: process.env.EMAIL_FROM_NAME ?? "Meie Meel",
    fromEmail: process.env.EMAIL_FROM ?? "uudised@meiemeel.ee",
    replyTo: process.env.EMAIL_REPLY_TO ?? "vastus@meiemeel.ee",
    publishTime: "08:00", // local Estonian time
    timezone: "Europe/Tallinn",
  },

  // ── Social media ───────────────────────────────────────────────────────
  social: {
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    twitter: process.env.NEXT_PUBLIC_TWITTER_URL ?? "",
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "",
  },

  // ── Monetization ───────────────────────────────────────────────────────
  monetization: {
    donationUrl: process.env.NEXT_PUBLIC_DONATION_URL ?? "",
    shopUrl: process.env.NEXT_PUBLIC_SHOP_URL ?? "",
  },

  // ── SEO ────────────────────────────────────────────────────────────────
  seo: {
    ogImageUrl: process.env.NEXT_PUBLIC_OG_IMAGE ?? "/og-default.png",
    twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE ?? "",
  },
} as const;

export type SiteLocale = (typeof siteConfig.locales)[number];
export type Category = (typeof siteConfig.categories)[number];
