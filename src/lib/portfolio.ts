import type { PortfolioData, Project, Section } from "./types";

export type { Project, Section, PortfolioData } from "./types";

/** Resolve a path stored in portfolioData.json (relative to /public) to a URL. */
export const asset = (path: string) =>
  /^(https?:|data:|blob:)/.test(path) ? path : `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;

/** True when a link field holds a real URL rather than a "#" placeholder. */
export const isRealUrl = (url?: string | null): url is string =>
  !!url && /^(https?:\/\/|mailto:)/.test(url.trim());

export function getYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const clean = url.trim();
  try {
    const u = new URL(clean);
    if (u.hostname.includes("youtube.com")) {
      const [, kind, id] = u.pathname.split("/");
      if ((kind === "shorts" || kind === "embed") && id?.length === 11) return id;
      const v = u.searchParams.get("v");
      if (v?.length === 11) return v;
    } else if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.slice(1);
      if (id.length === 11) return id;
    }
  } catch {
    /* fall through to regex */
  }
  const m = clean.match(/(?:youtu\.be\/|v\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?/]{11})/);
  return m ? m[1] : null;
}

export const youTubeThumb = (id: string, quality: "maxresdefault" | "hqdefault" = "hqdefault") =>
  `https://img.youtube.com/vi/${id}/${quality}.jpg`;

/** Cover image for a project card: first image, else the YouTube thumbnail, else null. */
export function projectCover(p: Project): string | null {
  if (p.images?.length) return asset(p.images[0]);
  const id = getYouTubeId(p.youtubeUrl);
  return id ? youTubeThumb(id) : null;
}

/** Visible sections in display order, each with its "01", "02"… number (hero is unnumbered). */
export function visibleSections(data: PortfolioData): { section: Section; index: string }[] {
  let n = 0;
  return data.sections
    .filter(s => s.visible)
    .map(section => ({
      section,
      index: section.type === "hero" ? "" : String(++n).padStart(2, "0"),
    }));
}
