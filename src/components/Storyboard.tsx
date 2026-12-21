"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { art } from "@/lib/art";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const frames = [
  { n: "01", title: "Producers license", body: "Film producers grant GGF authorised rights for rural distribution and public exhibition.", art: "story-license", alt: "Ink sketch of a clapperboard, a film reel and a signed licence with a fountain pen" },
  { n: "02", title: "GGF distributes", body: "We manage the films, give partners screening access and run the promotion.", art: "story-distribute", alt: "Ink sketch of a bicycle carrying film cans on a village road at dusk" },
  { n: "03", title: "Partners host", body: "SHGs, youth, social and cultural groups run shows in halls they already know.", art: "story-host", alt: "Ink sketch of a village hall at night, its door open and lit, bunting overhead", sign: true },
  { n: "04", title: "Villages watch", body: "Affordable cinema close to home, every Friday, Saturday and Sunday.", art: "story-watch", alt: "Ink sketch of an open-air screening, villagers seated on the ground facing a cloth screen" },
];

/**
 * How it works, told as a storyboard. On desktop the section pins and the frames pan
 * horizontally with scroll (start: "top top", pin the wrapper, scrub the track); each
 * frame's ink is brushed in (soft-edged mask) as it reaches the centre. On phones it is a vertical stack.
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
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
        // The track stops with the last frame's right edge at 88% of the screen (12vw right
        // padding), whatever the frame width. So each brush ends on the frame's right edge
        // reaching 90% / 89%, which the last frame always gets to, instead of a left-edge
        // position it may never reach (it used to stay half painted).
        gsap.utils.toArray<HTMLElement>(".sb-frame").forEach((f) => {
          gsap.fromTo(
            f.querySelector(".sb-ink"),
            { "--reveal": "0%" },
            {
              "--reveal": "116%",
              ease: "none",
              scrollTrigger: { trigger: f, containerAnimation: pan, start: "left 92%", end: "right 90%", scrub: true },
            },
          );
          gsap.fromTo(
            f.querySelector(".sb-wash"),
            { opacity: 0 },
            { opacity: 1, ease: "none", scrollTrigger: { trigger: f, containerAnimation: pan, start: "left 80%", end: "right 89%", scrub: true } },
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
    <section ref={wrap} id="how" className="relative overflow-hidden bg-bg-2 py-[clamp(90px,10vw,130px)] min-[900px]:py-[104px] min-[900px]:flex min-[900px]:min-h-[100dvh] min-[900px]:flex-col min-[900px]:justify-center">
      <div className="wrap w-full">
        <h2 className="display rv max-w-[22ch] text-[clamp(36px,4vw,60px)]">
          From a producer&rsquo;s film to a village screen.
        </h2>
      </div>
      <div
        ref={track}
        className="mt-14 flex flex-col gap-16 px-[var(--pad)] min-[900px]:mt-12 min-[900px]:w-max min-[900px]:flex-row min-[900px]:gap-[4vw] min-[900px]:pr-[12vw]"
        style={{ paddingLeft: "max(var(--pad), calc((100vw - var(--max)) / 2 + var(--pad)))" }}
      >
        {frames.map((f) => (
          <article key={f.n} className="sb-frame rv w-full min-[900px]:w-[min(36vw,50vh,560px)]">
            <div className="art-frame vignette relative aspect-[3/2] w-full">
              <img {...art(`${f.art}-wash`)} sizes="(min-width: 900px) 560px, 100vw" width={1120} height={747} alt="" aria-hidden="true" className="sb-wash absolute inset-0 h-full w-full" loading="lazy" decoding="async" />
              <img {...art(`${f.art}-ink`)} sizes="(min-width: 900px) 560px, 100vw" width={1120} height={747} alt={f.alt} className="sb-ink brush absolute inset-0 h-full w-full" loading="lazy" decoding="async" />
              {f.sign && (
                <span className="sb-wash painted" aria-hidden="true" style={{ left: "55.2%", top: "42.4%", width: "9.7%", height: "5.1%", fontSize: "2.7cqw" }}>
                  CINEMA
                </span>
              )}
            </div>
            <div className="mt-7 flex gap-6 px-[3.3%]">
              <span className="display pt-1 text-[24px] text-gold">{f.n}</span>
              <div>
                <h3 className="display text-[32px] font-medium leading-tight">{f.title}</h3>
                <p className="mt-2.5 max-w-[34ch] text-base text-ink-2">{f.body}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="wrap mt-10 hidden w-full min-[900px]:block" aria-hidden="true">
        <div className="h-px w-full bg-line">
          <div className="sb-progress h-px origin-left scale-x-0 bg-gold" />
        </div>
      </div>
    </section>
  );
}
