"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { siteConfig } from "@/config/site";

const NAV = [
  { href: "/admin", label: "Töölaud", icon: "⬛" },
  { href: "/admin/articles", label: "Artiklid", icon: "📄" },
  { href: "/admin/news-feed", label: "Uudiste voog", icon: "🔍" },
  { href: "/admin/issues", label: "Numbrid", icon: "📬" },
  { href: "/admin/subscribers", label: "Tellijad", icon: "👥" },
  { href: "/admin/social", label: "Sotsiaalmeedia", icon: "📢" },
  { href: "/admin/settings", label: "Seaded", icon: "⚙️" },
];

interface AdminSidebarProps {
  user?: { name?: string | null; email?: string | null };
}

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-56 flex-shrink-0 bg-white border-r border-black/8 flex flex-col h-full">
      <div className="px-5 py-4 border-b border-black/8">
        <span className="font-serif text-xl">{siteConfig.name}</span>
        <p className="text-xs text-gray-400 mt-0.5">Toimetus</p>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[#E8F5EE] text-[#2D6A4F] font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span className="text-base leading-none">{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-black/8">
        <div className="px-3 py-2 text-xs text-gray-500 truncate">{user?.email}</div>
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          Logi välja
        </button>
      </div>
    </aside>
  );
}
