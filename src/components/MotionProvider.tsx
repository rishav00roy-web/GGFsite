"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll reveals. Any element with class `rv` rises in as it enters view,
 * in batches so neighbours stagger like credits. Re-runs on every route change.
 * With reduced motion the CSS keeps `.rv` visible and nothing animates.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const triggers = ScrollTrigger.batch(".rv", {
        start: "top 88%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, overwrite: true }),
      });
      // Content above the fold on first paint.
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => triggers.forEach((t) => t.kill());
    });
    return () => mm.revert();
  }, [pathname]);

  return <>{children}</>;
}
