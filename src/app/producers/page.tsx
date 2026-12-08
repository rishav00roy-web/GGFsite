import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import EnquiryForm, { type Field } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Film producers and distributors",
  description: "Take your film to rural Assam. A new exhibition and distribution channel through village screening partners.",
};

const fields: Field[] = [
  { name: "house", label: "Production house", required: true, autoComplete: "organization" },
  { name: "contact", label: "Contact person", required: true, autoComplete: "name" },
  { name: "film", label: "Film title", required: true },
  { name: "language", label: "Language", required: true },
  { name: "genre", label: "Genre" },
  { name: "status", label: "Release status", type: "select", options: ["In production", "Completed, not released", "Released in theatres", "Released on OTT or TV"], required: true },
  { name: "rights", label: "Rural distribution rights available", type: "select", options: ["Yes", "Partly", "Not sure"], required: true },
  { name: "phone", label: "Contact number", type: "tel", required: true, autoComplete: "tel" },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", wide: true },
  { name: "message", label: "Message", type: "textarea" },
];

const services = ["Rural film distribution", "Community cinema exhibition", "Regional film promotion", "Local audience development", "Screening network management"];

export default function ProducersPage() {
  return (
    <>
      <PageHead
        title="Take your film to rural Assam."
        intro="GGF gives films an additional exhibition and distribution channel: screenings in village halls and public venues, run by local partners, for audiences far from city cinemas."
        art={{ src: "/art/vignette-producers.webp", alt: "Ink sketch of a vintage film camera on a tripod beside a director's chair and a film reel" }}
      />
      <section className="wrap grid gap-20 pb-32 pt-16 min-[900px]:pt-[120px] lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <aside>
          <h2 className="display rv text-[clamp(40px,3.6vw,56px)]">What we offer</h2>
          <ul className="mt-6">
            {services.map((s) => (
              <li key={s} className="rv display border-t border-line py-4 text-[26px]">{s}</li>
            ))}
          </ul>
        </aside>
        <div className="rv">
          <EnquiryForm
            fields={fields}
            submitLabel="Send enquiry"
            subject="Producer enquiry"
          />
        </div>
      </section>
    </>
  );
}
