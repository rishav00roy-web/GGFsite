import Link from "next/link";
import Hero from "@/components/Hero";
import Storyboard from "@/components/Storyboard";
import Credits from "@/components/Credits";
import Drawing from "@/components/Drawing";
import { site, mapsUrl } from "@/lib/site";

/*
  The homepage carries the whole story in one scroll: what GGF is, how it works,
  how to partner, what producers get, when screenings start and how to reach us.
  Each topic links to its own page for the detail.
*/
export default function Home() {
  return (
    <>
      <Hero />

      {/* About: the statement rolls up like credits, the river drawing beside it */}
      <section className="space" id="about">
        <div className="wrap">
          <Credits
            className="display max-w-[16ch] text-[clamp(44px,6vw,92px)] leading-[1.06]"
            lines={["Every village", "deserves the magic", "of cinema."]}
          />
          <div className="mt-20 grid items-center gap-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <Drawing
              src="/art/vignette-about.webp"
              alt="Ink sketch of the Brahmaputra winding past village huts and palms, a country boat on the water"
              ratio={4 / 3}
              className="w-full"
            />
            <div className="rv max-w-[46ch] space-y-5 text-lg text-ink-2">
              <p>
                Most of rural Assam is hours from the nearest cinema hall. GGF Media &amp; Entertainment takes films to the
                places people already gather: panchayat auditoriums, community halls and village venues.
              </p>
              <p>
                We get authorised rural exhibition rights from producers and distributors, then work with local groups to
                screen those films close to home.
              </p>
              <div className="pt-4">
                <Link href="/about" className="link text-ink">Read about GGF</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Storyboard />

      {/* Partner: the main conversion */}
      <section className="space" id="partner">
        <div className="wrap">
          <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <h2 className="display rv text-[clamp(46px,5.8vw,92px)]">Start a cinema in your village.</h2>
              <p className="rv mt-8 max-w-[44ch] text-lg text-ink-2">
                Become an authorised GGF screening partner. We supply licensed films, training and distribution support. You
                bring the venue and the people, and build a local business.
              </p>
              <Link href="/partner" className="btn rv mt-12">Become a partner</Link>
            </div>
            <Drawing
              src="/art/vignette-partner.webp"
              alt="Ink sketch of an empty hall with folding chairs, film cans and a small projector on a table, light from the doorway"
              ratio={4 / 3}
              className="w-full"
            />
          </div>
          <dl className="mt-24 grid gap-x-14 gap-y-10 border-t border-line pt-12 md:grid-cols-3">
            {[
              ["Who can apply", "SHGs and JLGs, youth groups, social and cultural organisations, and cooperatives."],
              ["What you need", "A hall or public venue, a group to run the shows, and a will to bring people together."],
              ["What GGF gives you", "Licensed films, training to run the shows, and scheduling and promotion from us."],
            ].map(([t, d]) => (
              <div key={t} className="rv">
                <dt className="display text-[30px] font-medium leading-tight">{t}</dt>
                <dd className="mt-3 max-w-[34ch] text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Producers: list on the left, the camera drawing on the right */}
      <section className="space bg-bg-2" id="producers">
        <div className="wrap grid items-center gap-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <Drawing
            src="/art/vignette-producers.webp"
            alt="Ink sketch of a vintage film camera on a wooden tripod beside a director's chair and a film reel"
            ratio={4 / 3}
            className="order-last w-full lg:order-first"
          />
          <div>
            <h2 className="display rv max-w-[13ch] text-[clamp(44px,5.4vw,84px)]">Take your film to rural Assam.</h2>
            <p className="rv mt-7 max-w-[42ch] text-lg text-ink-2">
              A new exhibition channel for regional and independent films, with audiences that rarely see a big screen.
            </p>
            <ul className="rv mt-10 border-b border-line">
              {["Rural film distribution", "Community cinema exhibition", "Regional film promotion"].map((s) => (
                <li key={s} className="display border-t border-line py-4 text-[26px]">{s}</li>
              ))}
            </ul>
            <div className="rv mt-10">
              <Link href="/producers" className="link">Send a producer enquiry</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Screenings: an honest empty state, lettered on the notice board */}
      <section className="space" id="screenings">
        <div className="wrap">
          <div className="grid items-end gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <h2 className="display rv max-w-[14ch] text-[clamp(42px,5vw,76px)]">The first season is being scheduled now.</h2>
              <p className="rv mt-7 max-w-[40ch] text-lg text-ink-2">
                Shows will run Friday to Sunday to begin with, then every day. Films, venues and times go up as soon as
                they are confirmed.
              </p>
              <div className="rv mt-10">
                <Link href="/screenings" className="link">Get told when films reach your district</Link>
              </div>
            </div>
            <Drawing
              src="/art/vignette-screenings.webp"
              alt="Ink sketch of a wooden notice board on an easel outside a village hall, a lantern beside it, the board reading Coming soon"
              ratio={4 / 3}
              className="w-full"
            >
              <span
                className="painted display"
                aria-hidden="true"
                style={{ left: "22%", top: "20.1%", width: "32.6%", height: "32.2%", fontSize: "7cqw", transform: "rotate(-1.2deg)" }}
              >
                Coming
                <br />
                soon
              </span>
            </Drawing>
          </div>
          <div className="rv mt-20 grid border-y border-line md:grid-cols-3">
            {[
              ["Friday", "Evening shows"],
              ["Saturday", "Matinee and evening"],
              ["Sunday", "Family shows"],
            ].map(([d, s], i) => (
              <div key={d} className={`border-line py-8 md:pr-6 ${i < 2 ? "border-b md:border-b-0 md:border-r" : ""} ${i > 0 ? "md:pl-10" : ""}`}>
                <p className="display text-[clamp(44px,5vw,76px)] leading-none">{d}</p>
                <p className="mt-4 text-sm text-ink-3">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact: where we are, and the one action again */}
      <section className="space border-t border-line" id="contact">
        <div className="wrap grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
          <div>
            <h2 className="display rv max-w-[15ch] text-[clamp(44px,5.4vw,84px)]">Bring the first show to your village.</h2>
            <div className="rv mt-12 flex flex-wrap items-center gap-8">
              <Link href="/partner" className="btn">Become a partner</Link>
              <Link href="/contact" className="link">Ask us a question</Link>
            </div>
          </div>
          <address className="rv grid content-start gap-8 not-italic">
            <div>
              <h3 className="text-[15px] font-semibold">Office</h3>
              <p className="mt-2 text-ink-2">
                {site.address[0]}
                <br />
                {site.address[1]}
              </p>
              <a className="link mt-3" href={mapsUrl} target="_blank" rel="noreferrer">Open in Google Maps</a>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold">Email</h3>
              <a className="link mt-2" href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </address>
        </div>
      </section>
    </>
  );
}
