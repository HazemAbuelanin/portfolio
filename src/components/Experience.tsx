import { usePortfolio } from "@/context/PortfolioContext";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

export default function Experience({ section, index }: SectionProps) {
  const { experience } = usePortfolio();

  return (
    <section id={section.id} className="border-t border-white/5 bg-zinc-950 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        <ol className="relative space-y-4">
          {experience.map(job => {
            const current = job.period.includes("Present");
            return (
              <Reveal as="li" key={`${job.company}-${job.role}`}>
                <article className="group grid gap-4 rounded-2xl border border-white/5 p-6 transition-colors hover:border-white/10 hover:bg-white/[0.02] md:grid-cols-[200px_1fr] md:gap-8 md:p-8">
                  <div className="flex flex-row items-center gap-3 md:flex-col md:items-start md:gap-2">
                    <span className="font-mono text-xs text-zinc-500">{job.period}</span>
                    {current && (
                      <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                        Current
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white">{job.role}</h3>
                    <p className="text-sm font-medium text-primary">{job.company}</p>
                    <ul className="mt-4 space-y-2.5">
                      {job.points.map((point, j) => (
                        <li
                          key={j}
                          className="relative pl-5 text-[15px] leading-7 text-zinc-400 before:absolute before:left-0 before:top-[0.7rem] before:h-1.5 before:w-1.5 before:rounded-full before:bg-zinc-600 [&_strong]:font-medium [&_strong]:text-zinc-100"
                          dangerouslySetInnerHTML={{ __html: point }}
                        />
                      ))}
                    </ul>
                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {job.tags.map(tag => (
                        <li key={tag} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-400">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
