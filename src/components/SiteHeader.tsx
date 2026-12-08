"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/site";

/**
 * Floating pill nav. liquidGL turns it into refracting liquid glass (WebGPU/WebGL);
 * the CSS backdrop blur in `.glass-nav` is the fallback if the library can't start.
 * liquidGL ignores `position: fixed`, so the pill is `sticky`.
 */
export default function SiteHeader() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const el = ref.current;
    import("liquid-gl")
      .then(({ default: liquidGL }) => {
        // Glass only on larger screens; phones keep the lighter CSS blur.
        if (cancelled || !el || !window.matchMedia("(min-width: 900px)").matches) return;
        liquidGL({
          target: ".glass-nav",
          snapshot: "body",
          resolution: 1.5,
          refraction: 0.004,
          bevelDepth: 0.05,
          bevelWidth: 0.12,
          frost: 2,
          tint: "rgba(30, 26, 22, 0.35)",
          shadow: false,
          specular: true,
          reveal: "fade",
        });
        el.classList.add("liquid-on");
      })
      .catch(() => {
        /* CSS fallback stays in place */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="glass-nav" ref={ref}>
      <div className="flex h-16 items-center justify-between pl-6 pr-2.5">
        <Link href="/" className="flex items-center gap-3" aria-label="GGF Media & Entertainment, home">
          <img src="/brand/ggf-mark.webp" alt="GGF" width={520} height={240} className="h-[34px] w-auto" fetchPriority="high" />
          <span className="hidden text-sm text-ink-2 sm:inline">
            Media &amp; Entertainment
          </span>
        </Link>
        <nav aria-label="Main" className="hidden gap-8 text-sm text-ink-2 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/partner" className="btn btn-sm">
            Become a partner
          </Link>
          <button
            type="button"
            className="grid h-[42px] w-[42px] place-items-center rounded-full text-ink lg:hidden"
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
        <nav id="mobile-nav" aria-label="Mobile" className="flex flex-col gap-1 px-6 pb-6 pt-2 lg:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="display py-2 text-3xl" onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
