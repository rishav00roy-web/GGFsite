"use client";

import { useState } from "react";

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
  successTitle: string;
  successBody: string;
};

const mobileOk = (v: string) => v.replace(/[^\d]/g, "").length >= 10;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/**
 * Generic enquiry form with inline validation. Frontend only for now: submissions are
 * not stored or sent anywhere yet (the backend comes in the next phase), and the
 * success message says so honestly.
 */
export default function EnquiryForm({ fields, submitLabel, successTitle, successBody }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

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
    if (Object.keys(next).length === 0) setSent(true);
    else document.getElementById(`f-${Object.keys(next)[0]}`)?.focus();
  }

  if (sent) {
    return (
      <div role="status" className="border-t border-line pt-10">
        <p className="display text-4xl">{successTitle}</p>
        <p className="mt-4 max-w-[46ch] text-ink-2">{successBody}</p>
        <p className="mt-6 text-sm text-ink-3">Preview build: this form is not connected yet, so nothing was sent.</p>
      </div>
    );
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
      <div className="sm:col-span-2">
        <button type="submit" className="btn">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
