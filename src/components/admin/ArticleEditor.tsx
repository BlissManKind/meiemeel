"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";

type ArticleStatus = "draft" | "ready" | "published" | "archived";
type ArticleType = "news" | "editorial" | "blog";
type FeaturedPosition = "hero" | "secondary" | "quick" | null;

interface ArticleData {
  id?: string;
  titleEt?: string | null;
  titleEn?: string | null;
  excerptEt?: string | null;
  excerptEn?: string | null;
  bodyEt?: string | null;
  bodyEn?: string | null;
  categorySlug?: string | null;
  type?: ArticleType | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  readMinutes?: number | null;
  sourceUrl?: string | null;
  sourceName?: string | null;
  status?: ArticleStatus | null;
  featured?: boolean | null;
  featuredPosition?: FeaturedPosition;
}

interface Props {
  initialData?: ArticleData;
}

const TYPES: { value: ArticleType; label: string }[] = [
  { value: "news", label: "Uudis" },
  { value: "editorial", label: "Arvamuslugu" },
  { value: "blog", label: "Blogi" },
];

const POSITIONS: { value: FeaturedPosition; label: string }[] = [
  { value: null, label: "Tavaline" },
  { value: "hero", label: "Hero (peauudis)" },
  { value: "secondary", label: "Teisene (suur kaart)" },
  { value: "quick", label: "Kiire lugemine" },
];

export default function ArticleEditor({ initialData }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isNew = !initialData?.id;

  const [form, setForm] = useState<ArticleData>({
    titleEt: initialData?.titleEt ?? "",
    titleEn: initialData?.titleEn ?? "",
    excerptEt: initialData?.excerptEt ?? "",
    excerptEn: initialData?.excerptEn ?? "",
    bodyEt: initialData?.bodyEt ?? "",
    bodyEn: initialData?.bodyEn ?? "",
    categorySlug: initialData?.categorySlug ?? siteConfig.categories[0].slug,
    type: initialData?.type ?? "news",
    imageUrl: initialData?.imageUrl ?? "",
    imageAlt: initialData?.imageAlt ?? "",
    readMinutes: initialData?.readMinutes ?? 3,
    sourceUrl: initialData?.sourceUrl ?? "",
    sourceName: initialData?.sourceName ?? "",
    status: initialData?.status ?? "draft",
    featured: initialData?.featured ?? false,
    featuredPosition: initialData?.featuredPosition ?? null,
  });

  const [activeTab, setActiveTab] = useState<"et" | "en">("et");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function set<K extends keyof ArticleData>(key: K, value: ArticleData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function save(targetStatus?: ArticleStatus) {
    setError("");
    const payload = { ...form, status: targetStatus ?? form.status };
    const url = isNew ? "/api/articles" : `/api/articles/${initialData!.id}`;
    const method = isNew ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({})) as { error?: string };
      setError(data.error ? JSON.stringify(data.error) : "Salvestamine ebaõnnestus");
      return;
    }

    if (isNew) {
      const data = await res.json() as { id?: string };
      router.push(`/admin/articles/${data.id}`);
    } else {
      setSaved(true);
      setForm((f) => ({ ...f, status: payload.status }));
    }
  }

  async function draftWithAI() {
    if (!form.sourceUrl && !form.titleEt) return;
    const res = await fetch("/api/ai/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.titleEt,
        sourceUrl: form.sourceUrl,
        sourceExcerpt: form.excerptEt,
        locale: activeTab,
      }),
    });
    if (!res.ok) return;
    const { draft } = await res.json() as { draft?: string };
    if (!draft) return;
    if (activeTab === "et") set("bodyEt", draft);
    else set("bodyEn", draft);
  }

  const wordCount = (activeTab === "et" ? form.bodyEt : form.bodyEn)
    ?.split(/\s+/).filter(Boolean).length ?? 0;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-gray-700">← Tagasi</button>
          <h1 className="text-xl font-serif">{isNew ? "Uus artikkel" : "Muuda artiklit"}</h1>
        </div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm text-green-600">Salvestatud ✓</span>}
          {error && <span className="text-sm text-red-600 max-w-xs truncate">{error}</span>}
          <button
            onClick={() => startTransition(() => { save("draft"); })}
            disabled={isPending}
            className="px-4 py-2 border border-gray-200 text-sm rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Salvesta mustand
          </button>
          {form.status !== "published" && (
            <button
              onClick={() => startTransition(() => { save("ready"); })}
              disabled={isPending}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              Märgi valmis
            </button>
          )}
          <button
            onClick={() => startTransition(() => { save("published"); })}
            disabled={isPending}
            className="px-4 py-2 bg-[#2D6A4F] text-white text-sm rounded-lg hover:bg-[#245840] transition-colors disabled:opacity-50"
          >
            {form.status === "published" ? "Uuenda" : "Avalda"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        {/* Main editing area */}
        <div className="space-y-4">
          {/* Language tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
            {(["et", "en"] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setActiveTab(lang)}
                className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors ${
                  activeTab === lang ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {lang === "et" ? "Eesti keeles" : "In English"}
              </button>
            ))}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              {activeTab === "et" ? "Pealkiri (ET) *" : "Title (EN)"}
            </label>
            <input
              value={(activeTab === "et" ? form.titleEt : form.titleEn) ?? ""}
              onChange={(e) => set(activeTab === "et" ? "titleEt" : "titleEn", e.target.value)}
              placeholder={activeTab === "et" ? "Artikli pealkiri eesti keeles" : "Article title in English"}
              className="w-full text-xl font-semibold px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] placeholder:font-normal placeholder:text-gray-300"
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              {activeTab === "et" ? "Sissejuhatus (ET)" : "Excerpt (EN)"}
            </label>
            <textarea
              value={(activeTab === "et" ? form.excerptEt : form.excerptEn) ?? ""}
              onChange={(e) => set(activeTab === "et" ? "excerptEt" : "excerptEn", e.target.value)}
              placeholder={activeTab === "et" ? "Lühike sissejuhatus (kuvatakse esilehel ja e-kirjas)" : "Short excerpt shown on homepage and in email"}
              rows={2}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-sm resize-none placeholder:text-gray-300"
            />
          </div>

          {/* Body */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-gray-500">
                {activeTab === "et" ? "Sisu (Markdown) *" : "Content (Markdown)"}
              </label>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">{wordCount} sõna</span>
                {(form.sourceUrl || form.titleEt) && (
                  <button
                    onClick={() => startTransition(draftWithAI)}
                    disabled={isPending}
                    className="text-xs text-[#2D6A4F] hover:underline disabled:opacity-50"
                  >
                    ✨ AI mustand
                  </button>
                )}
              </div>
            </div>
            <textarea
              value={(activeTab === "et" ? form.bodyEt : form.bodyEn) ?? ""}
              onChange={(e) => set(activeTab === "et" ? "bodyEt" : "bodyEn", e.target.value)}
              placeholder={activeTab === "et"
                ? "Kirjuta siia artikli sisu Markdown formaadis...\n\nNäide:\n**Oluline fakt** — lause tekstis.\n\n[Allikas](https://example.com)"
                : "Write article content in Markdown...\n\nExample:\n**Key fact** — sentence in text.\n\n[Source](https://example.com)"
              }
              rows={20}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] text-sm font-mono leading-relaxed resize-y placeholder:font-sans placeholder:text-gray-300"
            />
            <p className="text-xs text-gray-400 mt-1">
              Toetab Markdown: **paks**, *kursiiv*, [link](url), # pealkiri
            </p>
          </div>
        </div>

        {/* Sidebar settings */}
        <div className="space-y-4">
          {/* Status */}
          <div className="bg-white rounded-xl border border-black/8 p-4">
            <h3 className="text-sm font-medium mb-3">Olek</h3>
            <select
              value={form.status ?? "draft"}
              onChange={(e) => set("status", e.target.value as ArticleStatus)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            >
              <option value="draft">Mustand</option>
              <option value="ready">Valmis avaldamiseks</option>
              <option value="published">Avaldatud</option>
              <option value="archived">Arhiveeritud</option>
            </select>
          </div>

          {/* Type & Category */}
          <div className="bg-white rounded-xl border border-black/8 p-4 space-y-3">
            <h3 className="text-sm font-medium">Klassifikatsioon</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Tüüp</label>
              <select
                value={form.type ?? "news"}
                onChange={(e) => set("type", e.target.value as ArticleType)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              >
                {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Kategooria</label>
              <select
                value={form.categorySlug ?? ""}
                onChange={(e) => set("categorySlug", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              >
                {siteConfig.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Featured */}
          <div className="bg-white rounded-xl border border-black/8 p-4 space-y-3">
            <h3 className="text-sm font-medium">Esileht</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Positsioon</label>
              <select
                value={form.featuredPosition ?? ""}
                onChange={(e) => {
                  const v = (e.target.value || null) as FeaturedPosition;
                  set("featuredPosition", v);
                  set("featured", v !== null);
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              >
                {POSITIONS.map((p) => (
                  <option key={String(p.value)} value={p.value ?? ""}>{p.label}</option>
                ))}
              </select>
            </div>
            {form.featuredPosition === "hero" && (
              <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                Hero positsioon asendab eelmise peauudise.
              </p>
            )}
          </div>

          {/* Image */}
          <div className="bg-white rounded-xl border border-black/8 p-4 space-y-3">
            <h3 className="text-sm font-medium">Pilt</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Pildi URL</label>
              <input
                value={form.imageUrl ?? ""}
                onChange={(e) => set("imageUrl", e.target.value)}
                placeholder="https://..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>
            {form.imageUrl && (
              <img src={form.imageUrl} alt="" className="w-full rounded-lg object-cover aspect-video" />
            )}
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Alt-tekst</label>
              <input
                value={form.imageAlt ?? ""}
                onChange={(e) => set("imageAlt", e.target.value)}
                placeholder="Pildi kirjeldus"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>
          </div>

          {/* Source */}
          <div className="bg-white rounded-xl border border-black/8 p-4 space-y-3">
            <h3 className="text-sm font-medium">Allikas</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Allika nimi</label>
              <input
                value={form.sourceName ?? ""}
                onChange={(e) => set("sourceName", e.target.value)}
                placeholder="nt. ERR, BBC, Wired"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Allika URL</label>
              <input
                value={form.sourceUrl ?? ""}
                onChange={(e) => set("sourceUrl", e.target.value)}
                placeholder="https://..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>
          </div>

          {/* Read time */}
          <div className="bg-white rounded-xl border border-black/8 p-4">
            <label className="text-sm font-medium mb-2 block">Lugemisaeg (minutit)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={form.readMinutes ?? 3}
              onChange={(e) => set("readMinutes", Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
