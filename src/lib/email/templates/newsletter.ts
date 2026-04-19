import { siteConfig } from "@/config/site";

interface Article {
  titleEt: string;
  excerptEt: string | null;
  slug: string;
  categorySlug: string;
  imageUrl: string | null;
  authorName?: string;
  readMinutes?: number;
}

interface NewsletterTemplateOptions {
  issueNumber: number;
  locale: "et" | "en";
  articles: Article[];
  unsubscribeToken: string;
  editorialNote?: string;
}

export function buildNewsletterHtml(opts: NewsletterTemplateOptions): string {
  const { issueNumber, locale, articles, unsubscribeToken, editorialNote } = opts;
  const isEt = locale === "et";
  const baseUrl = siteConfig.url;
  const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${unsubscribeToken}`;
  const accent = siteConfig.theme.colorAccent;

  const hero = articles[0];
  const rest = articles.slice(1);

  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${siteConfig.name} #${issueNumber}</title>
</head>
<body style="margin:0;padding:0;background:#FAFAF7;font-family:'DM Sans',Helvetica,Arial,sans-serif;color:#1A1A18;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAF7;padding:24px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr><td style="background:#fff;border-radius:14px 14px 0 0;padding:28px 32px 20px;border-bottom:1px solid rgba(0,0,0,0.08);">
          <a href="${baseUrl}" style="text-decoration:none;color:#1A1A18;">
            <span style="font-size:24px;font-weight:400;letter-spacing:-0.02em;">${siteConfig.name}</span>
          </a>
          <p style="margin:4px 0 0;font-size:12px;color:#9A9A96;">
            ${isEt ? "Number" : "Issue"} #${issueNumber} · ${new Date().toLocaleDateString(isEt ? "et-EE" : "en-GB", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </td></tr>

        <!-- Editorial note -->
        ${editorialNote ? `
        <tr><td style="background:#fff;padding:0 32px 24px;">
          <div style="border-left:3px solid ${accent};padding-left:16px;font-style:italic;color:#5C5C58;font-size:14px;line-height:1.6;">${editorialNote}</div>
        </td></tr>` : ""}

        <!-- Hero article -->
        ${hero ? `
        <tr><td style="background:#fff;padding:0 32px 28px;">
          ${hero.imageUrl ? `<img src="${hero.imageUrl}" width="536" style="width:100%;border-radius:10px;margin-bottom:16px;display:block;" alt="">` : ""}
          <span style="display:inline-block;background:${accent}20;color:${accent};font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;">${hero.categorySlug}</span>
          <h2 style="margin:0 0 10px;font-size:22px;line-height:1.3;font-weight:600;">
            <a href="${baseUrl}/artiklid/${hero.slug}" style="color:#1A1A18;text-decoration:none;">${isEt ? hero.titleEt : hero.titleEt}</a>
          </h2>
          ${hero.excerptEt ? `<p style="margin:0 0 16px;color:#5C5C58;font-size:15px;line-height:1.6;">${hero.excerptEt}</p>` : ""}
          <a href="${baseUrl}/artiklid/${hero.slug}" style="display:inline-block;background:${accent};color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-size:13px;font-weight:500;">
            ${isEt ? "Loe edasi" : "Read more"} →
          </a>
        </td></tr>` : ""}

        <!-- Divider -->
        <tr><td style="padding:0 32px;"><hr style="border:none;border-top:1px solid rgba(0,0,0,0.08);margin:0;"></td></tr>

        <!-- Rest of articles -->
        ${rest.map((a) => `
        <tr><td style="background:#fff;padding:20px 32px;">
          <span style="font-size:11px;color:#9A9A96;text-transform:uppercase;letter-spacing:0.05em;">${a.categorySlug}</span>
          <h3 style="margin:4px 0 6px;font-size:16px;font-weight:600;line-height:1.4;">
            <a href="${baseUrl}/artiklid/${a.slug}" style="color:#1A1A18;text-decoration:none;">${a.titleEt}</a>
          </h3>
          ${a.excerptEt ? `<p style="margin:0;color:#5C5C58;font-size:13px;line-height:1.5;">${a.excerptEt}</p>` : ""}
        </td></tr>
        <tr><td style="padding:0 32px;"><hr style="border:none;border-top:1px solid rgba(0,0,0,0.06);margin:0;"></td></tr>
        `).join("")}

        <!-- Footer -->
        <tr><td style="background:#fff;border-radius:0 0 14px 14px;padding:24px 32px;text-align:center;">
          <p style="margin:0 0 8px;font-size:12px;color:#9A9A96;">${siteConfig.name} · ${siteConfig.domain}</p>
          <p style="margin:0;font-size:11px;color:#C0C0BC;">
            <a href="${unsubscribeUrl}" style="color:#9A9A96;">${isEt ? "Tühista tellimine" : "Unsubscribe"}</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
