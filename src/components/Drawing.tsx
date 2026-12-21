"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { art } from "@/lib/art";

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
  const name = src.match(/^\/art\/(.+)\.webp$/)?.[1];
  const srcSet = name ? art(name).srcSet : undefined;
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // A page's own header drawing paints on load; drawings further down paint with scroll.
        const tl = priority
          ? gsap.timeline({ delay: 0.35, defaults: { duration: 1.8 } })
          : gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 88%", end: "top 35%", scrub: 0.6 } });
        tl.fromTo(".dr-brush", { "--reveal": "0%" }, { "--reveal": "116%", ease: priority ? "power2.inOut" : "none" }, 0)
          .fromTo(".dr-paint", { scale: 1.06 }, { scale: 1, ease: priority ? "expo.out" : "none" }, 0);
      });
    },
    { scope: root, dependencies: [priority] },
  );
  return (
    <div ref={root} className={`art-frame relative ${className}`} style={{ aspectRatio: String(ratio) }}>
      <div className="dr-paint vignette absolute inset-0">
        <div className="dr-brush brush absolute inset-0">
        <img
          src={src}
          srcSet={srcSet}
          sizes="(min-width: 1024px) 50vw, 100vw"
          width={1280}
          height={Math.round(1280 / ratio)}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
        {children}
        </div>
      </div>
    </div>
  );
}
