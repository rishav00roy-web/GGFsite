"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import InkReveal from "./InkReveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Home hero. The projector draws itself in ink; when the last stroke lands, the gold
 * beam is painted outwards from the lens. On scroll the hero pins briefly: the headline
 * drifts up like rolling credits while the beam brightens and the projector eases back.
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

        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=70%", pin: true, scrub: 0.8 },
        });
        tl.to(".hero-copy", { yPercent: -18, opacity: 0.0, ease: "none" }, 0)
          .to(".hero-art", { scale: 0.94, xPercent: 3, ease: "none" }, 0)
          .fromTo(".hero-beam", { filter: "brightness(1)" }, { filter: "brightness(1.6)", ease: "none" }, 0);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hero-beam", { "--beam": "120%" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative -mt-[96px] min-h-[100dvh] overflow-hidden">
      <div className="hero-art absolute origin-right">
        <img src="/art/projector-beam.webp" alt="" aria-hidden="true" className="hero-beam plate-cover" />
        <InkReveal
          ink="/art/projector-ink.webp"
          wash="/art/projector-wash.webp"
          arrival="/art/projector-arrival.webp"
          width={2400}
          height={1500}
          alt="An ink drawing of a vintage 35mm film projector, its lens throwing a beam of golden light"
          className="absolute inset-0"
          onDone={() => paintBeam.current()}
        />
      </div>
      <div className="hero-veil pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="hero-copy wrap relative z-10 flex min-h-[100dvh] flex-col justify-start pb-12 pt-[132px] min-[900px]:justify-center min-[900px]:pb-6 min-[900px]:pt-[236px]">
        <h1 className="display text-[clamp(52px,6.9vw,104px)]">
          <span className="block overflow-hidden pb-2"><span className="hero-line block">Cinema beyond cities.</span></span>
          <span className="block overflow-hidden pb-3"><span className="hero-line block">For every village.</span></span>
        </h1>
        <p className="hero-fade mt-8 max-w-[30ch] text-xl text-ink-2">
          Licensed films, screened in village halls across Assam by local partners.
        </p>
        <div className="hero-fade mt-12 flex flex-wrap items-center gap-8">
          <Link href="/partner" className="btn pointer-events-auto">Become a partner</Link>
          <Link href="/#how" className="link pointer-events-auto">See how it works</Link>
        </div>
      </div>
    </section>
  );
}
