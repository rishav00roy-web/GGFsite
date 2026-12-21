"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import InkReveal from "./InkReveal";
import { art } from "@/lib/art";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Home hero. The projector draws itself in ink; when the last stroke lands, the gold
 * beam is painted outwards from the lens. As you scroll away the headline drifts up
 * faster than the page and the projector eases back. No pinning (no empty screen), and the
 * copy only starts to fade once the hero is more than half gone, so it reads at full strength.
 * On phones the drawing sits under the copy instead of behind it.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const beamTl = useRef<gsap.core.Timeline | null>(null);
  const paintBeam = useRef<() => void>(() => {});

  useGSAP(
    (_ctx, contextSafe) => {
      // Painted once the ink drawing finishes: the beam spreads out from the lens.
      paintBeam.current = contextSafe!(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        beamTl.current?.kill();
        beamTl.current = gsap.timeline().to(".hero-beam", { "--beam": "120%", duration: 2.2, ease: "power2.out" });
      });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Headline lines rise in, one after another, like a title card.
        gsap.from(".hero-line", { yPercent: 110, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.2 });
        gsap.from(".hero-fade", { opacity: 0, y: 20, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 0.7 });
        gsap.set(".hero-beam", { "--beam": "0%" });

        // Scroll-out parallax: transforms and opacity only, scrubbed to the hero leaving the screen.
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.8 } })
          .to(".hero-copy", { yPercent: -22, ease: "none", duration: 1 }, 0)
          .to(".hero-copy", { opacity: 0, ease: "power1.in", duration: 0.45 }, 0.55)
          .to(".hero-art", { scale: 0.94, xPercent: 3, yPercent: 6, ease: "none", duration: 1 }, 0);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hero-beam", { "--beam": "120%" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-hero className="relative -mt-[96px] flex min-h-[100svh] flex-col overflow-hidden">
      <div className="hero-art order-last">
        <img {...art("projector-beam")} sizes="(min-width: 900px) 75vw, 110vw" width={1800} height={1125} alt="" aria-hidden="true" className="hero-beam plate-cover" />
        <InkReveal
          ink={art("projector-ink")}
          wash={art("projector-wash")}
          arrival="/art/projector-arrival.webp"
          width={2400}
          height={1500}
          alt="An ink drawing of a vintage 35mm film projector, its lens throwing a beam of golden light"
          className="absolute inset-0"
          onDone={() => paintBeam.current()}
        />
      </div>
      <div className="hero-veil pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="hero-copy wrap relative z-10 flex w-full flex-col pt-[124px] min-[900px]:min-h-[100svh] min-[900px]:justify-center min-[900px]:pb-6 min-[900px]:pt-[236px]">
        <h1 className="display text-[clamp(38px,6.9vw,104px)] leading-[1.08]">
          <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span className="hero-line block">Cinema beyond cities.</span></span>
          <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]"><span className="hero-line block">For every village.</span></span>
        </h1>
        <p className="hero-fade mt-6 max-w-[30ch] text-lg text-ink-2 min-[900px]:mt-8 min-[900px]:text-xl">
          Licensed films, screened in village halls across Assam by local partners.
        </p>
        <div className="hero-fade mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 min-[900px]:mt-12">
          <Link href="/partner" className="btn pointer-events-auto">Become a partner</Link>
          <Link href="/#how" className="link pointer-events-auto">See how it works</Link>
        </div>
      </div>
    </section>
  );
}
