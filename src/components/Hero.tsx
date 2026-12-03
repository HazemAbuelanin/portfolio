import { ArrowRight, Github, Linkedin, Mail } from "lucide-react";
import { asset } from "@/lib/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";
import type { SectionProps } from "./SectionHeading";

export default function Hero({ section }: Partial<SectionProps>) {
  const { profile, awards } = usePortfolio();

  const stats = [
    ...awards.slice(0, 3).map(a => ({ value: a.rank, label: `${a.event.split(" (")[0]} · ${a.year}`, sub: a.detail })),
    { value: "20+", label: "Engineers led", sub: "founded the university's first AV team" },
  ];

  return (
    <section id={section?.id ?? "top"} className="relative overflow-hidden pt-28 md:pt-36">
      {/* Background texture + glow */}
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[960px] -translate-x-1/2 bg-[radial-gradient(closest-side,hsl(199_89%_60%/0.12),transparent)]" />

      <div className="relative mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 md:grid-cols-[1fr_auto] md:gap-16">
          <div className="animate-fade-in">

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {profile.name}
            </h1>
            <p className="mt-3 text-xl font-medium text-primary sm:text-2xl">{profile.role}</p>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-400">{profile.bio}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                View my work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <div className="ml-1 flex items-center gap-1">
                {[
                  { href: profile.github, label: "GitHub", Icon: Github },
                  { href: profile.linkedin, label: "LinkedIn", Icon: Linkedin },
                  { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
                ].map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="rounded-full p-2.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-56 animate-fade-in sm:w-64 md:w-72">
            <div className="absolute -inset-4 rounded-[2.25rem] bg-[radial-gradient(closest-side,hsl(199_89%_60%/0.18),transparent)]" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-900">
              <img
                src={asset(profile.profileImage)}
                alt={`Portrait of ${profile.name}`}
                className="aspect-[4/5] w-full object-cover object-top"
                loading="eager"
              />
            </div>
          </div>
        </div>

        {/* Highlights */}
        <dl className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
          {stats.map(s => (
            <div key={s.label} className="bg-zinc-950/90 p-5 md:p-6">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="text-3xl font-bold tracking-tight text-white">{s.value}</span>
                <span className="mt-2 block text-sm font-medium text-zinc-200">{s.label}</span>
                <span className="mt-0.5 block text-xs text-zinc-500">{s.sub}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
