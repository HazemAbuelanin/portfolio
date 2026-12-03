import { Trophy } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

export default function Awards({ section, index }: SectionProps) {
  const { awards } = usePortfolio();

  return (
    <section id={section.id} className="border-t border-white/5 bg-zinc-950 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        <div className="grid gap-5 sm:grid-cols-2">
          {awards.map(a => (
            <Reveal key={a.title + a.year}>
              <article className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.04] to-transparent p-6 md:p-8">
                <Trophy className="absolute -right-4 -top-4 h-28 w-28 text-white/[0.03]" aria-hidden />
                <div className="flex items-start justify-between gap-4">
                  <span className="bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-5xl font-bold tracking-tight text-transparent">
                    {a.rank}
                  </span>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-xs text-zinc-400">
                    {a.year}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{a.title}</h3>
                <p className="mt-1 text-sm text-primary">{a.event}</p>
                <p className="mt-3 text-sm text-zinc-500">{a.detail}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
