import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface CandidateInput {
  title: string;
  excerpt: string;
}

interface CuratorResult {
  score: number; // 0-1, how positive/impactful/relevant
  summaryEt: string;
  summaryEn: string;
  isPositive: boolean;
}

export async function scoreCandidate(input: CandidateInput): Promise<CuratorResult> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 300,
    system: `You are a news curator for a positive, solutions-focused newsletter called "Meie Meel"
(Estonian for "Our Mind"). Your job is to evaluate news articles for their positivity,
impact, and relevance to people who believe in a bright future.

Respond ONLY with valid JSON in this format:
{
  "score": 0.85,
  "isPositive": true,
  "summaryEt": "Lühike eestikeelne kokkuvõte (1-2 lauset)",
  "summaryEn": "Short English summary (1-2 sentences)"
}

Score 0.8+ = genuinely positive progress story worth sharing
Score 0.5-0.8 = neutral but relevant
Score 0-0.5 = negative, conflict-focused, or not relevant`,
    messages: [
      {
        role: "user",
        content: `Title: ${input.title}\n\nExcerpt: ${input.excerpt}`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "{}";
  const parsed = JSON.parse(text);
  return {
    score: parsed.score ?? 0.5,
    isPositive: parsed.isPositive ?? false,
    summaryEt: parsed.summaryEt ?? "",
    summaryEn: parsed.summaryEn ?? "",
  };
}

interface DraftOptions {
  title: string;
  sourceUrl: string;
  sourceExcerpt: string;
  locale: "et" | "en";
}

export async function draftArticle(opts: DraftOptions): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1500,
    system: `You are an assistant helping a journalist write articles for a positive Estonian newsletter called "Meie Meel".
Write in a neutral, warm, future-oriented tone. The editor will review and personalise the text.
Write in ${opts.locale === "et" ? "Estonian" : "English"}.
Format as clean markdown paragraphs. No headers. No bullet points. 3-4 paragraphs.`,
    messages: [
      {
        role: "user",
        content: `Write an article based on this source:
Title: ${opts.title}
Excerpt: ${opts.sourceExcerpt}
Source: ${opts.sourceUrl}

Important: link to the original source naturally in the text.`,
      },
    ],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}
