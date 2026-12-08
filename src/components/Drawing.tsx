"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { art } from "@/lib/art";

gsap.registerPlugin(useGSAP);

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
 * One of the ink drawings that open each topic. Children are laid over the picture
 * (lettering painted on a board or sign). The header drawing of an inner page (priority)
 * paints once on load, left to right like a brush pass; drawings further down the page
 * are simply there, so nothing moves just because the page scrolled.
 * Reduced motion: every drawing is simply there.
 */
export default function Drawing({ src, alt, ratio, className = "", priority, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const name = src.match(/^\/art\/(.+)\.webp$/)?.[1];
  const srcSet = name ? art(name).srcSet : undefined;
  useGSAP(
    () => {
      if (!priority) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 0.35, defaults: { duration: 1.8 } })
          .fromTo(".dr-paint", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "power2.inOut" }, 0)
          .fromTo(".dr-paint", { scale: 1.06 }, { scale: 1, ease: "expo.out" }, 0);
      });
    },
    { scope: root, dependencies: [priority] },
  );
  return (
    <div ref={root} className={`art-frame relative ${className}`} style={{ aspectRatio: String(ratio) }}>
      <div className="dr-paint vignette absolute inset-0">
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
  );
}
