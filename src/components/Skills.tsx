import { usePortfolio } from "@/context/PortfolioContext";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

export default function Skills({ section, index }: SectionProps) {
  const { skills } = usePortfolio();

  return (
    <section id={section.id} className="border-t border-white/5 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map(category => (
            <Reveal key={category.title} className="bg-zinc-950 p-6 md:p-7">
              <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">{category.title}</h3>
              <ul className="flex flex-wrap gap-2">
                {category.skills.map(skill => (
                  <li
                    key={skill}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-sm text-zinc-200"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
