import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import EnquiryForm from "@/components/EnquiryForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact GGF Media & Entertainment, Near Pulibor, Jorhat, Assam.",
};

export default function ContactPage() {
  return (
    <>
      <PageHead label="Contact" title={<>Write to us, <em>or visit.</em></>} />
      <section className="wrap grid gap-20 pb-32 lg:grid-cols-[4fr_7fr]">
        <aside className="rv space-y-10">
          <div>
            <h2 className="text-[13px] font-semibold">Address</h2>
            <p className="mt-3 text-ink-2">{site.name}<br />{site.address.join(", ")}</p>
          </div>
          <div>
            <h2 className="text-[13px] font-semibold">Email</h2>
            <a className="link mt-3" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div>
            <h2 className="text-[13px] font-semibold">WhatsApp</h2>
            <a className="link mt-3" href={site.whatsapp} target="_blank" rel="noreferrer">Message us <span aria-hidden="true">&rarr;</span></a>
          </div>
          <a
            className="link"
            href="https://www.google.com/maps/search/?api=1&query=Pulibor%2C%20Jorhat%2C%20Assam%20785007"
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps <span aria-hidden="true">&rarr;</span>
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
            successTitle="Thank you. We will be in touch."
            successBody="We have your message and will reply by email or phone."
          />
        </div>
      </section>
    </>
  );
}
