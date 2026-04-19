"use client";

import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export default function PublicNav() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/subscribers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setState(res.ok ? "ok" : "error");
    if (res.ok) setEmail("");
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/92 backdrop-blur-md border-b border-black/8">
      <div className="max-w-[1060px] mx-auto px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="font-serif text-[22px] tracking-tight whitespace-nowrap">
            {siteConfig.name}
          </Link>
          <div className="hidden md:flex gap-6 items-center">
            <Link href="/arhiiv" className="text-[13px] text-gray-500 hover:text-gray-900 font-medium transition-colors">Arhiiv</Link>
            <Link href="/blogi" className="text-[13px] text-gray-500 hover:text-gray-900 font-medium transition-colors">Blogi</Link>
            <Link href="/meist" className="text-[13px] text-gray-500 hover:text-gray-900 font-medium transition-colors">Meist</Link>
          </div>
        </div>
        <form onSubmit={subscribe} className="hidden md:flex gap-2 items-center">
          {state === "ok" ? (
            <span className="text-sm text-green-700 font-medium">Kontrollid oma e-maili ✓</span>
          ) : (
            <>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sinu@email.ee"
                required
                className="w-44 px-3 py-1.5 text-[13px] border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D6A4F] bg-gray-50"
              />
              <button
                type="submit"
                disabled={state === "loading"}
                className="px-4 py-1.5 bg-[#2D6A4F] text-white text-[13px] font-medium rounded-lg hover:bg-[#245840] transition-colors disabled:opacity-50"
              >
                {state === "loading" ? "..." : "Telli"}
              </button>
            </>
          )}
        </form>
      </div>
    </nav>
  );
}
