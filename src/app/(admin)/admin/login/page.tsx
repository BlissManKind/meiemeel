"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const result = await signIn("credentials", {
      email: fd.get("email"),
      password: fd.get("password"),
      redirect: false,
    });
    if (result?.error) {
      setError("Vale e-mail või parool.");
      setLoading(false);
    } else {
      window.location.href = "/admin";
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF7]">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-black/8 p-8">
        <h1 className="font-serif text-2xl mb-1">{siteConfig.name}</h1>
        <p className="text-sm text-gray-500 mb-6">Toimetus</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">E-mail</label>
            <input
              name="email"
              type="email"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Parool</label>
            <input
              name="password"
              type="password"
              required
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2D6A4F] text-white rounded-lg py-2 text-sm font-medium hover:bg-[#245840] transition-colors disabled:opacity-50"
          >
            {loading ? "Sisselogimine..." : "Logi sisse"}
          </button>
        </form>
      </div>
    </div>
  );
}
