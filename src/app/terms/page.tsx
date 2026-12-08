import type { Metadata } from "next";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Page() {
  return (
    <>
      <PageHead title="Terms and conditions" />
      <section className="wrap max-w-[70ch] pb-32 text-ink-2">
        <p>This page is a placeholder. The final terms and conditions will be published before the site launches.</p>
      </section>
    </>
  );
}
