import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "About",
  description: "GGF Media & Entertainment is a rural-focused film distribution and exhibition network, starting in Assam.",
};

const model = [
  ["Rights", "GGF obtains authorised rural distribution and public exhibition rights from film producers and distributors."],
  ["Partners", "We give screening access to local partners: SHGs, JLGs, youth, social and cultural organisations."],
  ["Shows", "Partners organise screenings in panchayat auditoriums, community halls and other approved venues, on a per-show or per-day agreement."],
  ["Revenue", "Ticket sales, local business and pre-screening advertisements, special screenings and community events."],
];

export default function AboutPage() {
  return (
    <>
      <PageHead
        label="About GGF"
        title={<>Cinema is not just <em>for cities.</em></>}
        intro="GGF Media & Entertainment is a rural-focused film distribution and exhibition network. We are starting in Assam, with one aim: make cinema accessible to every village."
      />
      <section className="wrap pb-32">
        <h2 className="rv text-[13px] font-semibold">How the model works</h2>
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
          <Link href="/producers" className="link self-center">Producer enquiries <span aria-hidden="true">&rarr;</span></Link>
        </div>
      </section>
    </>
  );
}
