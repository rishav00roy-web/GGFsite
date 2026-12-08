"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const frames = [
  { n: "01", title: "Producers license", body: "Film producers grant GGF authorised rights for rural distribution and public exhibition.", art: "story-license", alt: "Ink sketch of a clapperboard beside a film reel" },
  { n: "02", title: "GGF distributes", body: "We manage the films, give partners screening access and run the promotion.", art: "story-distribute", alt: "Ink sketch of stacked film cans and a road leading to a village" },
  { n: "03", title: "Partners host", body: "SHGs, youth, social and cultural groups run shows in halls they already know.", art: "story-host", alt: "Ink sketch of a community hall with its door open and bunting overhead" },
  { n: "04", title: "Villages watch", body: "Affordable cinema close to home, every Friday, Saturday and Sunday.", art: "story-watch", alt: "Ink sketch of an outdoor screen with an audience seen from behind" },
];

/**
 * How it works, told as a storyboard. On desktop the section pins and the frames pan
 * horizontally with scroll (start: "top top", pin the wrapper, scrub the track); each
 * frame's ink wipes in as it reaches the centre. On phones it is a vertical stack.
 */
export default function Storyboard() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const pan = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".sb-frame").forEach((f) => {
          gsap.fromTo(
            f.querySelector(".sb-ink"),
            { clipPath: "inset(0 100% 0 0)" },
            {
              clipPath: "inset(0 0% 0 0)",
              ease: "none",
              scrollTrigger: { trigger: f, containerAnimation: pan, start: "left 85%", end: "left 30%", scrub: true },
            },
          );
          gsap.fromTo(
            f.querySelector(".sb-wash"),
            { opacity: 0 },
            { opacity: 1, ease: "none", scrollTrigger: { trigger: f, containerAnimation: pan, start: "left 60%", end: "left 20%", scrub: true } },
          );
        });
        gsap.to(".sb-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: wrap.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
    },
    { scope: wrap },
  );

  return (
    <section ref={wrap} id="how" className="relative overflow-hidden bg-bg-2 py-[clamp(90px,10vw,130px)] min-[900px]:flex min-[900px]:min-h-[100dvh] min-[900px]:flex-col min-[900px]:justify-center">
      <div className="wrap w-full">
        <h2 className="display rv max-w-[22ch] text-[clamp(36px,4vw,60px)]">
          From a producer&rsquo;s film <em className="gold">to a village screen.</em>
        </h2>
      </div>
      <div
        ref={track}
        className="mt-14 flex flex-col gap-16 px-[var(--pad)] min-[900px]:mt-16 min-[900px]:w-max min-[900px]:flex-row min-[900px]:gap-[4vw] min-[900px]:pr-[12vw]"
        style={{ paddingLeft: "max(var(--pad), calc((100vw - var(--max)) / 2 + var(--pad)))" }}
      >
        {frames.map((f) => (
          <article key={f.n} className="sb-frame rv w-full min-[900px]:w-[min(40vw,58vh,600px)]">
            <div className="relative aspect-[3/2] w-full">
              <img src={`/art/${f.art}-wash.png`} alt="" aria-hidden="true" className="sb-wash absolute inset-0 h-full w-full" loading="lazy" />
              <img src={`/art/${f.art}-ink.png`} alt={f.alt} className="sb-ink absolute inset-0 h-full w-full" loading="lazy" />
            </div>
            <div className="mt-7 flex gap-6 px-[3.3%]">
              <span className="display pt-1 text-[22px] italic text-gold">{f.n}</span>
              <div>
                <h3 className="display text-[32px] font-medium leading-tight">{f.title}</h3>
                <p className="mt-2.5 max-w-[34ch] text-base text-ink-2">{f.body}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="wrap mt-14 hidden w-full min-[900px]:block" aria-hidden="true">
        <div className="h-px w-full bg-line">
          <div className="sb-progress h-px origin-left scale-x-0 bg-gold" />
        </div>
      </div>
    </section>
  );
}
