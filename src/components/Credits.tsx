"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * A statement that rolls up line by line like film credits, scrubbed to scroll.
 * Each line brightens from dim to full as it passes the middle of the screen.
 */
export default function Credits({ lines, className = "" }: { lines: React.ReactNode[]; className?: string }) {
  const root = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".credit-line").forEach((line) => {
          gsap.fromTo(
            line,
            { opacity: 0.12, y: 40 },
            { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: line, start: "top 92%", end: "top 55%", scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );
  return (
    <h2 ref={root} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="credit-line block">
          {l}
        </span>
      ))}
    </h2>
  );
}
