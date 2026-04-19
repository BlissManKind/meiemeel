import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function PublicFooter() {
  return (
    <footer className="border-t border-black/8 mt-20 bg-white">
      <div className="max-w-[1060px] mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-serif text-lg mb-3">{siteConfig.name}</h3>
          <p className="text-sm text-gray-500 leading-relaxed">{siteConfig.tagline}</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Teemad</h4>
          <ul className="space-y-1.5">
            {siteConfig.categories.slice(0, 4).map((c) => (
              <li key={c.slug}>
                <Link href={`/teema/${c.slug}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Meist</h4>
          <ul className="space-y-1.5">
            {[["Missioon", "/meist"], ["Blogi", "/blogi"], ["Arhiiv", "/arhiiv"], ["Kontakt", "/kontakt"]].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold mb-3">Jälgi</h4>
          <ul className="space-y-1.5">
            {siteConfig.social.facebook && <li><a href={siteConfig.social.facebook} target="_blank" rel="noopener" className="text-sm text-gray-500 hover:text-gray-900">Facebook</a></li>}
            {siteConfig.social.instagram && <li><a href={siteConfig.social.instagram} target="_blank" rel="noopener" className="text-sm text-gray-500 hover:text-gray-900">Instagram</a></li>}
            {siteConfig.social.twitter && <li><a href={siteConfig.social.twitter} target="_blank" rel="noopener" className="text-sm text-gray-500 hover:text-gray-900">Twitter / X</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-black/8 py-5 text-center">
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} {siteConfig.name} · <Link href="/privaatsus" className="hover:underline">Privaatsuspoliitika</Link>
        </p>
      </div>
    </footer>
  );
}
