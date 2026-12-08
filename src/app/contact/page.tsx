import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import { site, mapsUrl, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact GGF Media & Entertainment, Near Pulibor, Jorhat, Assam.",
};

export default function ContactPage() {
  return (
    <>
      <PageHead
        title="Write to us, or visit."
        intro="We are in Jorhat. Write about partnering, a film you want screened, or anything else."
        art={{ src: "/art/vignette-about.webp", alt: "Ink sketch of the Brahmaputra winding past village huts and palms, a country boat on the water" }}
      />
      <section className="wrap grid gap-20 pb-32 pt-16 min-[900px]:pt-[120px] lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <aside className="rv space-y-10">
          <h2 className="display text-[clamp(40px,3.6vw,56px)]">Find us</h2>
          <div>
            <h3 className="text-[15px] font-semibold">Address</h3>
            <p className="mt-3 text-ink-2">{site.name}<br />{site.address.join(", ")}</p>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold">Email</h3>
            <a className="link mt-3" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          {whatsappUrl && (
            <div>
              <h3 className="text-[15px] font-semibold">WhatsApp</h3>
              <a className="link mt-3" href={whatsappUrl} target="_blank" rel="noreferrer">Message us on WhatsApp</a>
            </div>
          )}
          <a
            className="link"
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps
          </a>
        </aside>
        <div className="rv">
          <EnquiryForm
            fields={[
              { name: "name", label: "Your name", required: true, autoComplete: "name" },
              { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
              { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", wide: true },
              { name: "topic", label: "About", type: "select", options: ["Becoming a partner", "Producer partnership", "Screenings", "Something else"], required: true, wide: true },
              { name: "message", label: "Message", type: "textarea", required: true },
            ]}
            submitLabel="Send message"
            subject="Message from the website"
          />
        </div>
      </section>
    </>
  );
}
