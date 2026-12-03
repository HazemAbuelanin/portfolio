import type { Section } from "@/lib/types";
import Reveal from "./Reveal";

export interface SectionProps {
  section: Section;
  /** "01", "02"… position among visible sections. */
  index: string;
}

export default function SectionHeading({ section, index }: SectionProps) {
  const { eyebrow, title, description } = section;
  if (!eyebrow && !title && !description) return null;
  return (
    <Reveal className="mb-12 md:mb-16">
      {eyebrow && (
        <p className="eyebrow mb-3">
          {index && <span className="text-zinc-500">{index} / </span>}
          {eyebrow}
        </p>
      )}
      {title && <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{title}</h2>}
      {description && <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">{description}</p>}
    </Reveal>
  );
}
