import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "About",
  description: "GGF Media & Entertainment is a rural-focused film distribution and exhibition network, starting in Assam.",
};

const model = [
  ["Rights", "GGF gets authorised rural distribution and exhibition rights from producers and distributors."],
  ["Partners", "Local groups such as SHGs, JLGs and youth or cultural organisations get screening access."],
  ["Shows", "Partners run shows in panchayat auditoriums and community halls, per show or per day."],
  ["Revenue", "Tickets, local advertising before the film, and special screenings."],
];

export default function AboutPage() {
  return (
    <>
      <PageHead
        title="Cinema is not just for cities."
        intro="GGF Media & Entertainment is a rural-focused film distribution and exhibition network. We are starting in Assam, with one aim: make cinema accessible to every village."
        art={{ src: "/art/vignette-about.webp", alt: "Ink sketch of the Brahmaputra winding past village huts and palms, a country boat on the water" }}
      />
      <section className="wrap pb-32 pt-16 min-[900px]:pt-[120px]">
        <h2 className="display rv text-[clamp(36px,4vw,60px)]">How the model works</h2>
        <div className="mt-8 grid gap-x-16 md:grid-cols-2">
          {model.map(([t, b]) => (
            <div key={t} className="rv border-t border-line py-10">
              <h3 className="display text-[34px] font-medium">{t}</h3>
              <p className="mt-3 max-w-[44ch] text-ink-2">{b}</p>
            </div>
          ))}
        </div>
        <p className="rv mt-10 max-w-[60ch] text-sm text-ink-3">
          The commercial arrangement between GGF and each partner is defined through individual agreements.
        </p>
        <div className="rv mt-20 flex flex-wrap gap-8">
          <Link href="/partner" className="btn">Become a partner</Link>
          <Link href="/producers" className="link self-center">Send a producer enquiry</Link>
        </div>
      </section>
    </>
  );
}
