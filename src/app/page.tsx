import Link from "next/link";
import Hero from "@/components/Hero";
import Storyboard from "@/components/Storyboard";
import Credits from "@/components/Credits";

export default function Home() {
  return (
    <>
      <Hero />

      {/* Statement, rolling up like credits */}
      <section className="space" id="about">
        <div className="wrap">
          <Credits
            className="display max-w-[17ch] text-[clamp(40px,5.6vw,86px)] leading-[1.08]"
            lines={[
              "Every village",
              <>deserves the <em className="gold">magic</em></>,
              "of cinema.",
            ]}
          />
          <div className="rv ml-auto mt-14 max-w-[44ch] space-y-5 text-lg text-ink-2">
            <p>
              Most of rural Assam is hours from the nearest cinema hall. GGF Media &amp; Entertainment takes films to the
              places people already gather: panchayat auditoriums, community halls and village venues.
            </p>
            <p>
              We obtain authorised rural exhibition rights from producers and distributors, then work with local groups to
              screen those films close to home.
            </p>
            <Link href="/about" className="link mt-3 text-ink">About GGF <span aria-hidden="true">&rarr;</span></Link>
          </div>
        </div>
      </section>

      <Storyboard />

      {/* Partner: the main conversion */}
      <section className="space">
        <div className="wrap grid items-end gap-16 lg:grid-cols-[7fr_5fr]">
          <div>
            <h2 className="display rv text-[clamp(44px,5.6vw,88px)]">
              Start a cinema <br className="hidden sm:block" />
              <em>in your village.</em>
            </h2>
            <p className="rv mt-8 max-w-[44ch] text-lg text-ink-2">
              Become an authorised GGF screening partner. We supply licensed films, training and distribution support. You
              bring the venue and the people, and build a local business.
            </p>
            <Link href="/partner" className="btn rv mt-12">Become a partner</Link>
          </div>
          <dl className="rv grid gap-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <dt className="text-[13px] font-semibold">Who can apply</dt>
              <dd className="mt-3 leading-[1.95] text-ink-2">SHGs and JLGs, youth groups, social and cultural organisations, and cooperatives.</dd>
            </div>
            <div>
              <dt className="text-[13px] font-semibold">What you need</dt>
              <dd className="mt-3 leading-[1.95] text-ink-2">A hall or public venue, a group to run the shows, and a will to bring people together.</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Screenings: honest empty state until the first season is published */}
      <section className="space border-t border-line">
        <div className="wrap">
          <p className="label rv">Screenings</p>
          <h2 className="display rv mt-6 max-w-[20ch] text-[clamp(38px,4.4vw,64px)]">The first season is being scheduled now.</h2>
          <div className="rv mt-16 grid border-t border-line md:grid-cols-3">
            {[
              ["Friday", "Evening shows"],
              ["Saturday", "Matinee and evening"],
              ["Sunday", "Family shows"],
            ].map(([d, s], i) => (
              <div key={d} className={`border-line py-8 md:pr-6 ${i < 2 ? "border-b md:border-b-0 md:border-r" : ""} ${i > 0 ? "md:pl-10" : ""}`}>
                <p className="display text-[clamp(44px,5vw,76px)] italic leading-none">{d}</p>
                <p className="mt-4 text-sm text-ink-3">{s}</p>
              </div>
            ))}
          </div>
          <div className="rv mt-12 flex flex-wrap items-center justify-between gap-6">
            <p className="max-w-[46ch] text-ink-2">Screenings will run three days a week to begin with, then expand to every day.</p>
            <Link href="/screenings" className="link">Get notified <span aria-hidden="true">&rarr;</span></Link>
          </div>
        </div>
      </section>

      {/* Producers */}
      <section className="space border-y border-line">
        <div className="wrap flex flex-wrap items-end justify-between gap-10">
          <h2 className="display rv max-w-[14ch] text-[clamp(42px,5.4vw,82px)]">
            Take your film to <em className="gold">rural Assam.</em>
          </h2>
          <div className="rv">
            <p className="mb-6 max-w-[36ch] text-ink-2">A new exhibition channel for regional and independent films, with audiences that rarely see a big screen.</p>
            <Link href="/producers" className="link">Producer enquiries <span aria-hidden="true">&rarr;</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
