import { GraduationCap } from "lucide-react";
import { usePortfolio } from "@/context/PortfolioContext";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

export default function About({ section, index }: SectionProps) {
  const { profile, education } = usePortfolio();

  return (
    <section id={section.id} className="py-20 md:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        <Reveal className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          <div className="space-y-4">
            {profile.aboutParagraphs.map((paragraph, i) => (
              <p
                key={i}
                className="text-lg leading-8 text-zinc-400 [&_strong]:font-medium [&_strong]:text-white"
                dangerouslySetInnerHTML={{ __html: paragraph }}
              />
            ))}

            <div className="flex items-start gap-3 pt-4 text-sm">
              <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-zinc-400">
                <span className="font-medium text-zinc-200">{education.degree}</span>, {education.school}
                <span className="mt-1 block font-mono text-xs text-zinc-500">
                  {education.period} · GPA {education.gpa}
                </span>
              </p>
            </div>
          </div>

          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">Focus areas</p>
            <ul className="flex flex-wrap gap-2">
              {profile.interests.map(item => (
                <li
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-zinc-300"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
