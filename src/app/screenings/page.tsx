import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Screening schedule",
  description: "GGF village screenings run Friday to Sunday across Assam. The first season is being scheduled now.",
};

export default function ScreeningsPage() {
  return (
    <>
      <PageHead
        title="The first season is coming soon."
        intro="Shows will run every Friday, Saturday and Sunday to begin with, and expand to the whole week. Films, venues and times will appear here as soon as they are confirmed."
        art={{
          src: "/art/vignette-screenings.webp",
          alt: "Ink sketch of a wooden notice board on an easel outside a village hall, a lantern beside it, the board reading Coming soon",
          children: (
            <span className="painted display" aria-hidden="true" style={{ left: "22%", top: "20.1%", width: "32.6%", height: "32.2%", fontSize: "7cqw", transform: "rotate(-1.2deg)" }}>
              Coming
              <br />
              soon
            </span>
          ),
        }}
      />
      <section className="wrap pb-32 pt-[120px]">
        <div className="rv grid border-y border-line md:grid-cols-3">
          {["Friday", "Saturday", "Sunday"].map((d, i) => (
            <div key={d} className={`border-line py-10 md:pr-6 ${i < 2 ? "border-b md:border-b-0 md:border-r" : ""} ${i > 0 ? "md:pl-10" : ""}`}>
              <p className="display text-[clamp(44px,5vw,76px)] leading-none">{d}</p>
              <p className="mt-4 text-sm text-ink-3">No shows published yet</p>
            </div>
          ))}
        </div>
        <div className="mt-24 grid gap-16 lg:grid-cols-[4fr_7fr]">
          <h2 className="display rv text-[clamp(32px,3.4vw,48px)]">Hear first when films come to your district.</h2>
          <div className="rv">
            <EnquiryForm
              fields={[
                { name: "name", label: "Your name", required: true, autoComplete: "name" },
                { name: "mobile", label: "WhatsApp number", type: "tel", required: true, autoComplete: "tel" },
                { name: "district", label: "District", required: true, wide: true },
              ]}
              submitLabel="Notify me"
              subject="Tell me about screenings"
            />
          </div>
        </div>
      </section>
    </>
  );
}
