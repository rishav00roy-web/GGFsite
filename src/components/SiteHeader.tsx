"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/lib/site";

/**
 * Floating pill nav with a CSS backdrop blur.
 *
 * "Become a partner" appears once per screen: on the home page the hero already carries it,
 * so the header button only shows after the hero has scrolled away; on /partner it never
 * shows. On phones the header is just the logo and the menu button; the menu opens full
 * screen and holds the partner button.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [heroInView, setHeroInView] = useState(pathname === "/");

  // Close the menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setHeroInView(pathname === "/");
  }

  useEffect(() => {
    // Only the home page has a hero; elsewhere heroInView is already false.
    const hero = document.querySelector("[data-hero]");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setHeroInView(e.isIntersecting), { rootMargin: "-30% 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const showCta = pathname !== "/partner" && !heroInView;

  return (
    <header className="glass-nav" data-open={open || undefined}>
      <div className="flex h-16 items-center justify-between pl-5 pr-2.5 lg:pl-6">
        <Link href="/" className="flex h-11 items-center" aria-label="GGF Media & Entertainment, home">
          <img src="/brand/ggf-mark.webp" alt="GGF" width={520} height={238} className="h-[32px] w-auto" fetchPriority="high" />
        </Link>
        <nav aria-label="Main" className="hidden gap-8 text-sm text-ink-2 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="transition-colors hover:text-ink aria-[current=page]:text-ink"
              aria-current={pathname === n.href ? "page" : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
          <Link
            href="/partner"
            className={`btn btn-sm hidden lg:inline-flex nav-cta ${showCta ? "" : "is-hidden"}`}
            tabIndex={showCta ? undefined : -1}
            aria-hidden={showCta ? undefined : true}
          >
            Become a partner
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-5 bg-current transition-transform duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="mobile-nav lg:hidden">
          <ul className="flex flex-col">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className="display block border-b border-line py-4 text-[34px] leading-tight"
                  aria-current={pathname === n.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/partner" className="btn mt-10 w-full" onClick={() => setOpen(false)}>
            Become a partner
          </Link>
        </nav>
      )}
    </header>
  );
}
