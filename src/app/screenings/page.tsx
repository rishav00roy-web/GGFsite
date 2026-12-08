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
        label="Screenings"
        title={<>The first season is <em>coming soon.</em></>}
        intro="Shows will run every Friday, Saturday and Sunday to begin with, and expand to the whole week. Films, venues and times will appear here as soon as they are confirmed."
      />
      <section className="wrap pb-32">
        <div className="rv grid border-y border-line md:grid-cols-3">
          {["Friday", "Saturday", "Sunday"].map((d, i) => (
            <div key={d} className={`border-line py-10 md:pr-6 ${i < 2 ? "border-b md:border-b-0 md:border-r" : ""} ${i > 0 ? "md:pl-10" : ""}`}>
              <p className="display text-[clamp(44px,5vw,76px)] italic leading-none">{d}</p>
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
              successTitle="You are on the list."
              successBody="We will message you on WhatsApp when screenings are announced in your district."
            />
          </div>
        </div>
      </section>
    </>
  );
}
