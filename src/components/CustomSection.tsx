import { ArrowUpRight } from "lucide-react";
import { asset, isRealUrl } from "@/lib/portfolio";
import type { CustomItem } from "@/lib/types";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

const html = (s: string) => ({ __html: s });
const richText = "[&_a]:text-primary [&_a]:underline [&_strong]:font-medium [&_strong]:text-zinc-100";

function Card({ item }: { item: CustomItem }) {
  const inner = (
    <>
      {item.image && (
        <div className="aspect-video overflow-hidden bg-zinc-900">
          <img src={asset(item.image)} alt="" loading="lazy" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {(item.subtitle || item.meta) && (
          <div className="mb-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-primary">{item.subtitle}</span>
            <span className="font-mono text-zinc-500">{item.meta}</span>
          </div>
        )}
        <h3 className="flex items-start justify-between gap-2 font-semibold text-white">
          {item.title}
          {isRealUrl(item.link) && <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500" />}
        </h3>
        {item.body && <p className={`mt-2 text-sm leading-6 text-zinc-400 ${richText}`} dangerouslySetInnerHTML={html(item.body)} />}
        {item.tags?.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {item.tags.map(t => (
              <li key={t} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-400">{t}</li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
  const cls = "flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]";
  return isRealUrl(item.link) ? (
    <a href={item.link} target="_blank" rel="noopener noreferrer" className={`${cls} transition-colors hover:border-white/20`}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

/** Renders sections added from the admin panel: "text", "cards" or "timeline". */
export default function CustomSection({ section, index }: SectionProps) {
  const items = section.items ?? [];
  return (
    <section id={section.id} className="border-t border-white/5 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        {section.type === "text" && (
          <Reveal className="max-w-3xl space-y-4">
            {(section.paragraphs ?? []).map((p, i) => (
              <p key={i} className={`text-lg leading-8 text-zinc-400 ${richText}`} dangerouslySetInnerHTML={html(p)} />
            ))}
          </Reveal>
        )}

        {section.type === "cards" && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, i) => (
              <Reveal key={i} className="h-full">
                <Card item={item} />
              </Reveal>
            ))}
          </div>
        )}

        {section.type === "timeline" && (
          <ol className="space-y-4">
            {items.map((item, i) => (
              <Reveal as="li" key={i}>
                <article className="grid gap-4 rounded-2xl border border-white/5 p-6 md:grid-cols-[200px_1fr] md:gap-8 md:p-8">
                  <span className="font-mono text-xs text-zinc-500">{item.meta}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {isRealUrl(item.link) ? (
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{item.title}</a>
                      ) : (
                        item.title
                      )}
                    </h3>
                    {item.subtitle && <p className="text-sm font-medium text-primary">{item.subtitle}</p>}
                    {item.body && <p className={`mt-3 text-[15px] leading-7 text-zinc-400 ${richText}`} dangerouslySetInnerHTML={html(item.body)} />}
                    {item.tags?.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {item.tags.map(t => (
                          <li key={t} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-400">{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
