import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Github, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { asset, getYouTubeId, isRealUrl, youTubeThumb } from "@/lib/portfolio";
import { usePortfolio } from "@/context/PortfolioContext";

function VideoPlayer({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
      {playing ? (
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button onClick={() => setPlaying(true)} className="group relative h-full w-full" aria-label={`Play video: ${title}`}>
          <img
            src={youTubeThumb(id, "maxresdefault")}
            alt=""
            className="h-full w-full object-cover"
            onError={e => ((e.target as HTMLImageElement).src = youTubeThumb(id))}
          />
          <span className="absolute inset-0 grid place-items-center bg-black/30 transition-colors group-hover:bg-black/45">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-zinc-950 shadow-2xl transition-transform group-hover:scale-110">
              <svg className="ml-1 h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;
  const step = (d: number) => setIndex(i => (i === null ? i : (i + d + images.length) % images.length));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        {images.map((img, i) => (
          <button
            key={img}
            onClick={() => setIndex(i)}
            className={`group overflow-hidden rounded-xl border border-white/10 bg-zinc-900 ${images.length % 2 === 1 && i === 0 ? "sm:col-span-2" : ""}`}
            aria-label={`Open image ${i + 1} of ${images.length}`}
          >
            <img
              src={asset(img)}
              alt={`${title}, image ${i + 1}`}
              loading="lazy"
              className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={o => !o && setIndex(null)}>
        <DialogContent className="max-w-5xl border-white/10 bg-zinc-950 p-2 sm:rounded-2xl [&>button]:hidden">
          <DialogTitle className="sr-only">{title} gallery</DialogTitle>
          {index !== null && (
            <div className="relative">
              <img src={asset(images[index])} alt={`${title}, image ${index + 1}`} className="max-h-[80vh] w-full rounded-xl object-contain" />
              <button onClick={() => setIndex(null)} className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
              {images.length > 1 && (
                <>
                  <button onClick={() => step(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80" aria-label="Previous image">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button onClick={() => step(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80" aria-label="Next image">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 font-mono text-xs text-white">
                    {index + 1} / {images.length}
                  </span>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

const ProjectDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const portfolio = usePortfolio();
  const projects = portfolio.projects;
  const idx = projects.findIndex(p => p.slug === slug);
  const project = idx >= 0 ? projects[idx] : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (project) document.title = `${project.cardTitle} · ${portfolio.profile.name}`;
    return () => {
      document.title = `${portfolio.profile.name} · ${portfolio.profile.role}`;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const backToProjects = () => navigate("/", { state: { scrollTo: "projects" } });

  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div>
          <p className="eyebrow mb-3">404</p>
          <h1 className="mb-6 text-2xl font-semibold text-white">Project not found</h1>
          <button onClick={backToProjects} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-zinc-950">
            <ArrowLeft className="h-4 w-4" /> Back to projects
          </button>
        </div>
      </div>
    );
  }

  const videoId = getYouTubeId(project.youtubeUrl);
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-32">
        <button onClick={backToProjects} className="group mb-10 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> All projects
        </button>

        <header className="max-w-4xl animate-fade-in">
          <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">{project.status}</span>
            {project.category && <span className="rounded-full border border-white/10 px-2.5 py-1 text-zinc-400">{project.category}</span>}
            <span className="font-mono text-zinc-500">{project.date}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl md:leading-[1.1]">{project.title}</h1>
          <p className="mt-6 text-lg leading-8 text-zinc-400">{project.description}</p>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 space-y-12">
            {videoId && <VideoPlayer id={videoId} title={project.title} />}
            {project.images?.length > 0 && <Gallery images={project.images} title={project.cardTitle} />}
            <article className="article max-w-3xl" dangerouslySetInnerHTML={{ __html: project.articleHtml }} />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
              <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">Tech stack</h2>
              <ul className="flex flex-wrap gap-1.5">
                {project.skills.map(s => (
                  <li key={s} className="rounded-md bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-300">
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {(isRealUrl(project.githubUrl) || isRealUrl(project.competitionUrl) || videoId) && (
              <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h2 className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">Links</h2>
                {isRealUrl(project.githubUrl) && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/5">
                    <span className="flex items-center gap-2"><Github className="h-4 w-4" /> Source code</span>
                    <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                  </a>
                )}
                {isRealUrl(project.competitionUrl) && (
                  <a href={project.competitionUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/5">
                    <span>Competition page</span>
                    <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                  </a>
                )}
                {videoId && (
                  <a href={project.youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/5">
                    <span>Watch on YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5 text-zinc-500" />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>

        {projects.length > 1 && (
          <nav className="mt-24 grid gap-4 border-t border-white/5 pt-10 sm:grid-cols-2" aria-label="More projects">
            <Link to={`/project/${prev.slug}`} className="group rounded-2xl border border-white/10 p-6 transition-colors hover:border-white/20">
              <span className="flex items-center gap-1.5 text-xs text-zinc-500"><ArrowLeft className="h-3.5 w-3.5" /> Previous</span>
              <span className="mt-2 block font-medium text-white group-hover:text-primary">{prev.cardTitle}</span>
            </Link>
            <Link to={`/project/${next.slug}`} className="group rounded-2xl border border-white/10 p-6 text-right transition-colors hover:border-white/20">
              <span className="flex items-center justify-end gap-1.5 text-xs text-zinc-500">Next <ArrowRight className="h-3.5 w-3.5" /></span>
              <span className="mt-2 block font-medium text-white group-hover:text-primary">{next.cardTitle}</span>
            </Link>
          </nav>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProjectDetail;
