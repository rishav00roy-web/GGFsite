"use client";

import { useState } from "react";
import { site } from "@/lib/site";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  wide?: boolean;
};

type Props = {
  fields: Field[];
  submitLabel: string;
  /** Subject line of the email the form prepares. */
  subject: string;
};

const mobileOk = (v: string) => v.replace(/[^\d]/g, "").length >= 10;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/**
 * Enquiry form with inline validation. There is no backend yet, so a valid form does not
 * pretend to send: it opens the visitor's email app with everything they typed, addressed
 * to GGF, and says so plainly. When the backend exists, replace `openEmail` with a POST.
 */
export default function EnquiryForm({ fields, submitLabel, subject }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    for (const f of fields) {
      const v = String(data.get(f.name) ?? "").trim();
      if (f.required && !v) next[f.name] = `Please enter ${f.label.toLowerCase()}.`;
      else if (v && f.type === "email" && !emailOk(v)) next[f.name] = "Please enter a valid email address.";
      else if (v && f.type === "tel" && !mobileOk(v)) next[f.name] = "Please enter a 10-digit mobile number.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`f-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    const body = fields
      .map((f) => `${f.label}: ${String(data.get(f.name) ?? "").trim() || "-"}`)
      .join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const err = errors[f.name];
        const common = {
          id,
          name: f.name,
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `${id}-err` : undefined,
          autoComplete: f.autoComplete,
        };
        return (
          <div key={f.name} className={`field ${f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}`}>
            <label htmlFor={id}>
              {f.label}
              {f.required ? "" : <span className="text-ink-3"> (optional)</span>}
            </label>
            {f.type === "select" ? (
              <select {...common} defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : f.type === "textarea" ? (
              <textarea {...common} placeholder={f.placeholder} />
            ) : (
              <input {...common} type={f.type ?? "text"} placeholder={f.placeholder} />
            )}
            {err && (
              <span id={`${id}-err`} className="err">
                {err}
              </span>
            )}
          </div>
        );
      })}
      <div className="flex flex-col gap-4 sm:col-span-2">
        <div>
          <button type="submit" className="btn">
            {submitLabel}
          </button>
        </div>
        <p className="max-w-[52ch] text-sm text-ink-3" role="status">
          {opened
            ? `Your email app should now be open with this filled in. Press send there. If nothing opened, write to ${site.email}.`
            : "This opens your email app with your answers filled in, ready to send to GGF."}
        </p>
      </div>
    </form>
  );
}
