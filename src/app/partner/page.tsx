import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import EnquiryForm, { type Field } from "@/components/EnquiryForm";
import { partnerTypes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Become a local cinema partner",
  description: "Start a village cinema business with GGF. SHGs, JLGs, youth, social and cultural groups can apply.",
};

const fields: Field[] = [
  { name: "organisation", label: "Organisation name", required: true, autoComplete: "organization" },
  { name: "applicant", label: "Your name", required: true, autoComplete: "name" },
  { name: "mobile", label: "Mobile number", type: "tel", required: true, autoComplete: "tel", placeholder: "10-digit mobile" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "district", label: "District", required: true },
  { name: "block", label: "Block", required: true },
  { name: "village", label: "Village", required: true },
  { name: "type", label: "Organisation type", type: "select", options: partnerTypes, required: true },
  { name: "venue", label: "Available hall or venue", required: true, placeholder: "For example: panchayat auditorium", wide: true },
  { name: "infrastructure", label: "Available equipment", placeholder: "Seating, power backup, sound, projector", wide: true },
  { name: "message", label: "Anything else we should know", type: "textarea" },
];

const benefits = [
  ["Licensed films", "Authorised access to films you can screen legally."],
  ["Training and guidance", "Technical and operational help to run your shows."],
  ["Distribution support", "Central scheduling, promotion and delivery from GGF."],
  ["A local business", "Income from tickets, local advertising and special screenings."],
];

export default function PartnerPage() {
  return (
    <>
      <PageHead
        title="Start your own village cinema."
        intro="Groups and individuals can become authorised GGF screening partners. Tell us about your group and your venue, and we will call you."
        art={{ src: "/art/vignette-partner.webp", alt: "Ink sketch of an empty hall with folding chairs, film cans and a small projector, light from the doorway" }}
      />
      <section className="wrap grid gap-20 pb-32 pt-16 min-[900px]:pt-[120px] lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <aside className="space-y-10">
          <h2 className="display rv text-[clamp(40px,3.6vw,56px)]">What partners get</h2>
          {benefits.map(([t, b]) => (
            <div key={t} className="rv border-t border-line pt-6">
              <h3 className="display text-[28px] font-medium">{t}</h3>
              <p className="mt-2 text-ink-2">{b}</p>
            </div>
          ))}
          <p className="rv text-sm text-ink-3">The commercial arrangement with each partner is set out in an individual agreement.</p>
        </aside>
        <div className="rv">
          <EnquiryForm
            fields={fields}
            submitLabel="Submit application"
            subject="Partner application"
          />
        </div>
      </section>
    </>
  );
}
