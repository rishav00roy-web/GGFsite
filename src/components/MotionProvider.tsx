"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll reveals. Any element with class `rv` rises in as it enters view,
 * in batches so neighbours stagger like credits. Re-runs on every route change.
 *
 * `.rv` is hidden by CSS only when JavaScript runs (no flash, and nothing stays hidden
 * without JS). With reduced motion the CSS keeps `.rv` visible and nothing animates.
 * Everything lives in one gsap.context that is reverted on route change / unmount.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.batch(".rv", {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, overwrite: true }),
        });
      });
    });
    // Fonts and lazy images change the layout after first paint: re-measure once they settle.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh, { once: true });
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [pathname]);

  return <>{children}</>;
}
