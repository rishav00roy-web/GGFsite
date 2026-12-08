import Drawing from "./Drawing";

type Props = {
  title: React.ReactNode;
  intro?: string;
  art?: { src: string; alt: string; children?: React.ReactNode };
};

/** Editorial page header for inner pages: the title and intro, with the topic's drawing beside them. */
export default function PageHead({ title, intro, art }: Props) {
  return (
    <section className={`wrap flex flex-col justify-center pb-24 pt-[128px] ${art ? "min-[900px]:min-h-[calc(100svh-80px)] min-[900px]:pb-12 min-[900px]:pt-[96px]" : "min-[900px]:pt-[184px]"}`}>
      <div className={art ? "grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : ""}>
        <div>
          <h1 className="display rv max-w-[15ch] text-[clamp(48px,6.2vw,96px)]">{title}</h1>
          {intro && <p className="rv mt-8 max-w-[46ch] text-lg text-ink-2">{intro}</p>}
        </div>
        {art && (
          <Drawing src={art.src} alt={art.alt} ratio={4 / 3} priority className="w-full">
            {art.children}
          </Drawing>
        )}
      </div>
    </section>
  );
}
