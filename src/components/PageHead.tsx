/** Simple editorial page header used by inner pages. */
export default function PageHead({ label, title, intro }: { label?: string; title: React.ReactNode; intro?: string }) {
  return (
    <section className="wrap pb-16 pt-[clamp(150px,16vw,200px)]">
      {label && <p className="label rv">{label}</p>}
      <h1 className="display rv mt-6 max-w-[16ch] text-[clamp(48px,6.4vw,96px)]">{title}</h1>
      {intro && <p className="rv mt-8 max-w-[48ch] text-lg text-ink-2">{intro}</p>}
    </section>
  );
}
