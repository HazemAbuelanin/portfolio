import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { projectCover, getYouTubeId, type Project } from "@/lib/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import SectionHeading, { type SectionProps } from "./SectionHeading";
import Reveal from "./Reveal";

function Cover({ project, className }: { project: Project; className?: string }) {
  const cover = projectCover(project);
  const hasVideo = !!getYouTubeId(project.youtubeUrl);
  return (
    <div className={cn("relative overflow-hidden bg-zinc-900", className)}>
      {cover ? (
        <img
          src={cover}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="bg-grid grid h-full w-full place-items-center">
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-600">{project.category}</span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent" />
      {hasVideo && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          <PlayCircle className="h-3.5 w-3.5" /> Video
        </span>
      )}
    </div>
  );
}

function Tags({ skills, max }: { skills: string[]; max: number }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {skills.slice(0, max).map(s => (
        <li key={s} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-400">
          {s}
        </li>
      ))}
      {skills.length > max && (
        <li className="rounded-md px-1 py-1 font-mono text-[11px] text-zinc-500">+{skills.length - max}</li>
      )}
    </ul>
  );
}

function FeaturedCard({ project, reverse }: { project: Project; reverse: boolean }) {
  return (
    <Link
      to={`/project/${project.slug}`}
      className="group grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02] transition-colors hover:border-white/20 md:grid-cols-2"
    >
      <Cover project={project} className={cn("aspect-video md:aspect-auto md:min-h-[340px]", reverse && "md:order-2")} />
      <div className="flex flex-col p-6 md:p-10">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{project.status}</span>
          <span className="font-mono text-zinc-500">{project.date}</span>
        </div>
        <h3 className="text-2xl font-semibold tracking-tight text-white">{project.cardTitle}</h3>
        <p className="mt-3 leading-7 text-zinc-400">{project.description}</p>
        <div className="mt-6">
          <Tags skills={project.skills} max={6} />
        </div>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-medium text-white">
          Read case study
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/project/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition-colors hover:border-white/20"
    >
      <Cover project={project} className="aspect-video" />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-primary">{project.status}</span>
          <span className="shrink-0 font-mono text-zinc-500">{project.date}</span>
        </div>
        <h3 className="font-semibold leading-snug text-white">{project.cardTitle}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-zinc-400">{project.description}</p>
        <div className="mt-auto pt-5">
          <Tags skills={project.skills} max={3} />
        </div>
      </div>
    </Link>
  );
}

export default function Projects({ section, index }: SectionProps) {
  const portfolio = usePortfolio();
  const projects = portfolio.projects;
  const featured = projects.filter(p => p.featured);
  const others = projects.filter(p => !p.featured);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(others.map(p => p.category || "Other")))],
    [others]
  );
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? others : others.filter(p => (p.category || "Other") === filter);

  return (
    <section id={section.id} className="border-t border-white/5 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading section={section} index={index} />

        <div className="space-y-6">
          {featured.map((p, i) => (
            <Reveal key={p.slug}>
              <FeaturedCard project={p} reverse={i % 2 === 1} />
            </Reveal>
          ))}
        </div>

        {others.length > 0 && (
          <div className="mt-20">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h3 className="text-xl font-semibold text-white">More projects</h3>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
                {categories.map(c => (
                  <button
                    key={c}
                    role="tab"
                    aria-selected={filter === c}
                    onClick={() => setFilter(c)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition-colors",
                      filter === c
                        ? "border-white bg-white text-zinc-950"
                        : "border-white/10 text-zinc-400 hover:border-white/30 hover:text-white"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map(p => (
                <Reveal key={p.slug} className="h-full">
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 text-center">
          <a
            href={portfolio.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
          >
            <Github className="h-4 w-4" /> More on GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
