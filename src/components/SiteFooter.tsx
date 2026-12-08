import Link from "next/link";
import { site, whatsappUrl } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="pb-12 pt-28">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <img src="/brand/ggf-emblem.webp" alt="GGF Media & Entertainment" width={900} height={656} loading="lazy" className="-ml-2 w-[240px]" />
            <p className="display mt-6 max-w-[20ch] text-[32px] leading-tight">{site.tagline}</p>
          </div>
          <div>
            <h2 className="mb-3.5 text-[15px] font-semibold">Visit</h2>
            <ul className="whitespace-nowrap text-[15px] leading-[1.9] text-ink-2">
              {site.address.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3.5 text-[15px] font-semibold">Write</h2>
            <ul className="whitespace-nowrap text-[15px] leading-[1.9] text-ink-2">
              <li><a className="hover:text-ink" href={`mailto:${site.email}`}>{site.email}</a></li>
              {whatsappUrl && (
                <li><a className="hover:text-ink" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a></li>
              )}
            </ul>
          </div>
          <div>
            <h2 className="mb-3.5 text-[15px] font-semibold">Explore</h2>
            <ul className="whitespace-nowrap text-[15px] leading-[1.9] text-ink-2">
              <li><Link className="hover:text-ink" href="/partner">Become a partner</Link></li>
              <li><Link className="hover:text-ink" href="/producers">For producers</Link></li>
              <li><Link className="hover:text-ink" href="/screenings">Screenings</Link></li>
              <li><Link className="hover:text-ink" href="/about">About</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-28 flex flex-col justify-between gap-3 border-t border-line pt-7 text-[13px] text-ink-3 sm:flex-row">
          <span>&copy; 2026 {site.name}. CIN {site.cin}</span>
          <span className="flex gap-6">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
