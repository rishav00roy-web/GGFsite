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
        <img src="/art/projector-beam.png" alt="" aria-hidden="true" className="hero-beam plate-cover" />
        <InkReveal
          ink="/art/projector-ink.png"
          wash="/art/projector-wash.png"
          arrival="/art/projector-arrival.png"
          width={2400}
          height={1500}
          alt="An ink drawing of a vintage 35mm film projector, its lens throwing a beam of golden light"
          className="absolute inset-0"
          onDone={() => paintBeam.current()}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(11,10,9,.75)_0%,rgba(11,10,9,.2)_45%,rgba(11,10,9,0)_60%),linear-gradient(180deg,rgba(11,10,9,0)_70%,var(--bg)_100%)]" />

      <div className="hero-copy wrap relative z-10 flex min-h-[100dvh] flex-col justify-start pb-[12vh] pt-[132px] min-[900px]:justify-center min-[900px]:pt-[150px]">
        <p className="label hero-fade">GGF Rural Cinema Network, Assam</p>
        <h1 className="display mt-7 text-[clamp(50px,6.4vw,96px)]">
          <span className="block overflow-hidden pb-2"><span className="hero-line block">Cinema beyond cities.</span></span>
          <span className="block overflow-hidden pb-3"><span className="hero-line block italic">For every village.</span></span>
        </h1>
        <p className="hero-fade mt-6 max-w-[32ch] text-lg text-ink-2">
          We license films from producers and screen them in community halls across Assam, run by local partners.
        </p>
        <div className="hero-fade mt-10 flex flex-wrap items-center gap-8">
          <Link href="/partner" className="btn pointer-events-auto">Become a partner</Link>
          <Link href="/#how" className="link pointer-events-auto">How it works <span aria-hidden="true">&rarr;</span></Link>
        </div>
      </div>
    </section>
  );
}
