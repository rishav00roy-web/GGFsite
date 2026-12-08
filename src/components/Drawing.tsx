"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = {
  src: string;
  alt: string;
  /** width / height of the picture, e.g. 4 / 3 */
  ratio: number;
  className?: string;
  priority?: boolean;
  children?: React.ReactNode;
};

/**
 * One of the ink drawings that open each topic. As it scrolls in, the drawing is
 * uncovered left to right like a brush pass and settles from a slight push-in.
 * Children are laid over the picture (lettering painted on a board or sign).
 * The header drawing of an inner page (priority) paints once on load instead.
 * Reduced motion: the drawing is simply there.
 */
export default function Drawing({ src, alt, ratio, className = "", priority, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // A page's own header drawing paints on load; drawings further down paint with scroll.
        const tl = priority
          ? gsap.timeline({ delay: 0.35, defaults: { duration: 1.8 } })
          : gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 30%", scrub: 0.6 } });
        tl.fromTo(".dr-paint", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: priority ? "power2.inOut" : "power1.inOut" }, 0)
          .fromTo(".dr-paint", { scale: 1.06 }, { scale: 1, ease: priority ? "expo.out" : "none" }, 0);
      });
    },
    { scope: root, dependencies: [priority] },
  );
  return (
    <div ref={root} className={`art-frame relative ${className}`} style={{ aspectRatio: String(ratio) }}>
      <div className="dr-paint vignette absolute inset-0">
        <img
          src={src}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {children}
      </div>
    </div>
  );
}
