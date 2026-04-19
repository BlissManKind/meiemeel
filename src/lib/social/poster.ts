import { siteConfig } from "@/config/site";

interface PostContent {
  text: string;
  imageUrl?: string;
  articleUrl: string;
}

// ── Twitter / X ────────────────────────────────────────────────────────────
export async function postToTwitter(content: PostContent): Promise<string> {
  const body: Record<string, unknown> = { text: `${content.text}\n\n${content.articleUrl}` };

  const res = await fetch("https://api.twitter.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) throw new Error(`Twitter API error: ${res.status}`);
  const data = await res.json() as { data?: { id?: string } };
  return data.data?.id ?? "";
}

// ── Facebook Page ──────────────────────────────────────────────────────────
export async function postToFacebook(content: PostContent): Promise<string> {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_TOKEN;

  const body = new URLSearchParams({
    message: `${content.text}\n\n${content.articleUrl}`,
    access_token: token ?? "",
    ...(content.imageUrl ? { picture: content.imageUrl } : {}),
  });

  const res = await fetch(`https://graph.facebook.com/v19.0/${pageId}/feed`, {
    method: "POST",
    body,
  });

  if (!res.ok) throw new Error(`Facebook API error: ${res.status}`);
  const data = await res.json() as { id?: string };
  return data.id ?? "";
}

// ── LinkedIn ───────────────────────────────────────────────────────────────
export async function postToLinkedIn(content: PostContent): Promise<string> {
  const authorUrn = process.env.LINKEDIN_AUTHOR_URN; // urn:li:organization:xxx

  const payload = {
    author: authorUrn,
    lifecycleState: "PUBLISHED",
    specificContent: {
      "com.linkedin.ugc.ShareContent": {
        shareCommentary: { text: `${content.text}\n\n${content.articleUrl}` },
        shareMediaCategory: "NONE",
      },
    },
    visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
  };

  const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.LINKEDIN_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(`LinkedIn API error: ${res.status}`);
  const id = res.headers.get("x-restli-id");
  return id ?? "";
}

export type Platform = "twitter" | "facebook" | "linkedin";

export async function publishToplatform(platform: Platform, content: PostContent): Promise<string> {
  switch (platform) {
    case "twitter": return postToTwitter(content);
    case "facebook": return postToFacebook(content);
    case "linkedin": return postToLinkedIn(content);
  }
}
