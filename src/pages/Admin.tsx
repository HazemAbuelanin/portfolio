import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle, Award, Braces, Briefcase, CheckCircle, Code2, Download, ExternalLink, FolderKanban,
  Github, GraduationCap, LayoutTemplate, Loader2, LogOut, RotateCcw, Save, Send, User,
} from "lucide-react";
import { publishedData, usePortfolioStore } from "@/context/PortfolioContext";
import type { PortfolioData } from "@/lib/types";
import FieldEditor, { type Json } from "@/components/admin/FieldEditor";
import SectionsManager from "@/components/admin/SectionsManager";
import ProjectsManager from "@/components/admin/ProjectsManager";
import SkillsManager from "@/components/admin/SkillsManager";
import type { ProjectEntry } from "@/components/admin/ProjectModal";
import type { PendingFile } from "@/components/admin/ImageUploader";

/*
 * Private admin panel at /admin. It is not linked from the site, is excluded from search
 * engines, and is only downloaded when someone opens /admin.
 *
 * Access control: on the live site you sign in with a GitHub token that has write access to
 * the portfolio repository. Publishing commits with that token, so nobody without it can
 * change the site. On `npm run dev` (localhost) no sign-in is needed.
 */

const IS_DEV = import.meta.env.DEV;
const LS = { token: "admin_gh_token", owner: "admin_gh_owner", repo: "admin_gh_repo", branch: "admin_gh_branch" };

type Tab = "layout" | "profile" | "experience" | "projects" | "awards" | "skills" | "education" | "json" | "publish";

const TABS: { id: Tab; label: string; Icon: typeof User }[] = [
  { id: "layout", label: "Sections & Layout", Icon: LayoutTemplate },
  { id: "profile", label: "Profile & About", Icon: User },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "awards", label: "Awards", Icon: Award },
  { id: "skills", label: "Skills", Icon: Code2 },
  { id: "education", label: "Education", Icon: GraduationCap },
  { id: "json", label: "Raw JSON", Icon: Braces },
  { id: "publish", label: "Save & Publish", Icon: Send },
];

const EXPERIENCE_TEMPLATE = { role: "", company: "", period: "", points: [""], tags: [] };
const AWARD_TEMPLATE = { year: "", rank: "", title: "", event: "", detail: "" };

const getStored = (k: string, fallback = "") => localStorage.getItem(k) ?? sessionStorage.getItem(k) ?? fallback;

type Status = { kind: "idle" | "busy" | "ok" | "err"; msg?: string };

function StatusBanner({ status }: { status: Status }) {
  if (status.kind === "idle") return null;
  const styles = {
    busy: "border-sky-500/40 bg-sky-500/10 text-sky-200",
    ok: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
    err: "border-red-500/40 bg-red-500/10 text-red-200",
  }[status.kind];
  return (
    <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {status.kind === "busy" && <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />}
      {status.kind === "ok" && <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      {status.kind === "err" && <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <span className="break-words">{status.msg}</span>
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">{title}</h2>
        {description && <p className="mt-1 text-sm text-zinc-400">{description}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── Sign-in ─────────────────────────────────────────────────────────────────
function SignIn({ onSignedIn, onCancel }: { onSignedIn: () => void; onCancel?: () => void }) {
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState(getStored(LS.owner, "HazemAbuelanin"));
  const [repo, setRepo] = useState(getStored(LS.repo, "portfolio"));
  const [remember, setRemember] = useState(true);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async () => {
    setStatus({ kind: "busy", msg: "Checking token with GitHub…" });
    try {
      const r = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Authorization: `Bearer ${token.trim()}`, Accept: "application/vnd.github+json" },
      });
      if (!r.ok) throw new Error(r.status === 401 ? "Invalid token." : `GitHub said ${r.status}. Check owner/repo and token access.`);
      const j = (await r.json()) as { permissions?: { push?: boolean } };
      if (!j.permissions?.push) throw new Error("This token can't write to the repository.");
      const store = remember ? localStorage : sessionStorage;
      store.setItem(LS.token, token.trim());
      store.setItem(LS.owner, owner);
      store.setItem(LS.repo, repo);
      onSignedIn();
    } catch (e) {
      setStatus({ kind: "err", msg: e instanceof Error ? e.message : String(e) });
    }
  };

  const input = "w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none";
  return (
    <div className="grid min-h-screen place-items-center bg-zinc-950 px-4">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
        <div>
          <h1 className="text-xl font-semibold text-white">Admin sign-in</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Sign in with a GitHub token that can write to your portfolio repository.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Owner</label>
            <input className={input} value={owner} onChange={e => setOwner(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Repository</label>
            <input className={input} value={repo} onChange={e => setRepo(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Personal access token</label>
          <input
            type="password"
            autoFocus
            className={`${input} font-mono`}
            placeholder="github_pat_…"
            value={token}
            onChange={e => setToken(e.target.value)}
            onKeyDown={e => e.key === "Enter" && token && submit()}
          />
          <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300">
            Create a fine-grained token (this repo only, Contents: Read and write) <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="accent-sky-500" />
          Remember on this device
        </label>
        <button
          onClick={submit}
          disabled={!token || status.kind === "busy"}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
        >
          <Github className="h-4 w-4" /> Sign in
        </button>
        {onCancel && (
          <button onClick={onCancel} className="w-full text-sm text-zinc-400 hover:text-white">
            Back to the editor
          </button>
        )}
        <StatusBanner status={status} />
      </div>
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export default function Admin() {
  const [signedIn, setSignedIn] = useState(() => IS_DEV || !!getStored(LS.token));
  const { data, setData, isDraft, discardDraft } = usePortfolioStore();
  const [tab, setTab] = useState<Tab>("layout");
  const [connecting, setConnecting] = useState(false);
  const [hasToken, setHasToken] = useState(() => !!getStored(LS.token));
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [branch, setBranch] = useState(getStored(LS.branch, "main"));

  // Keep the admin page out of search engines.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    document.title = "Admin";
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (tab === "json") { setJsonText(JSON.stringify(data, null, 2)); setJsonError(""); }
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const mergePending = useCallback((files: PendingFile[]) =>
    setPending(prev => {
      const map = new Map(prev.map(f => [f.publicPath, f]));
      files.forEach(f => map.set(f.publicPath, f));
      return [...map.values()];
    }), []);

  const patch = <K extends keyof PortfolioData>(key: K) => (value: PortfolioData[K]) =>
    setData(d => ({ ...d, [key]: value }));

  const signOut = () => {
    Object.values(LS).forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
    setHasToken(false);
    setSignedIn(IS_DEV);
  };

  const payload = () => JSON.stringify(data, null, 2) + "\n";

  // Local dev: write straight to src/data/portfolioData.json
  const saveLocal = async () => {
    setStatus({ kind: "busy", msg: "Saving to src/data/portfolioData.json…" });
    try {
      const res = await fetch("/api/save-portfolio", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload() });
      if (!res.ok) throw new Error(await res.text());
      setStatus({ kind: "ok", msg: "Saved to src/data/portfolioData.json. Commit and push it to go live." });
    } catch (e) {
      setStatus({ kind: "err", msg: e instanceof Error ? e.message : String(e) });
    }
  };

  // Live: commit images + data file to GitHub; GitHub Actions rebuilds the site.
  const publish = async () => {
    const token = getStored(LS.token);
    const owner = getStored(LS.owner, "HazemAbuelanin");
    const repo = getStored(LS.repo, "portfolio");
    if (!token) { setConnecting(true); return; }
    localStorage.setItem(LS.branch, branch);
    const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/vnd.github+json" };
    const api = (path: string) => `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
    const shaOf = async (path: string) => {
      const r = await fetch(`${api(path)}?ref=${branch}`, { headers });
      return r.ok ? ((await r.json()) as { sha: string }).sha : null;
    };
    const put = async (path: string, content: string, message: string) => {
      const sha = await shaOf(path);
      const r = await fetch(api(path), { method: "PUT", headers, body: JSON.stringify({ message, content, branch, ...(sha ? { sha } : {}) }) });
      if (!r.ok) throw new Error(`Saving ${path} failed: ${r.status} ${await r.text()}`);
    };
    try {
      const images = pending.filter(f => f.dataBase64);
      for (const [i, f] of images.entries()) {
        setStatus({ kind: "busy", msg: `Uploading image ${i + 1} of ${images.length}…` });
        await put(`public/${f.publicPath}`, f.dataBase64, `Upload image: ${f.name}`);
      }
      setPending([]);
      setStatus({ kind: "busy", msg: "Committing portfolio data…" });
      await put("src/data/portfolioData.json", btoa(unescape(encodeURIComponent(payload()))), "Update portfolio via admin panel");
      setStatus({ kind: "ok", msg: `Published. GitHub Actions is rebuilding the site; changes go live in about a minute.` });
    } catch (e) {
      setStatus({ kind: "err", msg: e instanceof Error ? e.message : String(e) });
    }
  };

  const downloadBackup = () => {
    const url = URL.createObjectURL(new Blob([payload()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(jsonText) as PortfolioData;
      for (const k of ["profile", "projects", "sections"] as const) if (!(k in parsed)) throw new Error(`Missing "${k}".`);
      setData(parsed);
      setJsonError("");
      setStatus({ kind: "ok", msg: "JSON applied to your draft." });
    } catch (e) {
      setJsonError(e instanceof Error ? e.message : String(e));
    }
  };

  if (!signedIn || connecting) {
    return (
      <SignIn
        onSignedIn={() => { setSignedIn(true); setHasToken(true); setConnecting(false); setStatus({ kind: "idle" }); }}
        onCancel={connecting ? () => setConnecting(false) : undefined}
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-700 font-mono text-xs">HA</span>
            <div>
              <p className="text-sm font-semibold">Portfolio admin</p>
              <p className="text-xs text-zinc-500">{isDraft ? "Unpublished changes" : "Matches the published site"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isDraft && (
              <button
                onClick={() => confirm("Discard all unpublished changes?") && discardDraft()}
                className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white sm:inline-flex"
              >
                <RotateCcw className="h-4 w-4" /> Discard
              </button>
            )}
            <Link to="/" target="_blank" className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800">
              <ExternalLink className="h-4 w-4" /> Preview
            </Link>
            <button onClick={() => setTab("publish")} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-zinc-200">
              <Send className="h-4 w-4" /> Publish
            </button>
            {(!IS_DEV || hasToken) && (
              <button onClick={signOut} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-red-400" aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto md:sticky md:top-20 md:flex-col md:self-start">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                tab === id ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 space-y-6 pb-24">
          {tab !== "publish" && <StatusBanner status={status} />}

          {tab === "layout" && (
            <Panel title="Sections & Layout" description="Changes show up in Preview immediately and go live when you publish.">
              <SectionsManager sections={data.sections} onChange={patch("sections")} onPendingFiles={mergePending} onOpenTab={t => setTab(t as Tab)} />
            </Panel>
          )}

          {tab === "profile" && (
            <Panel title="Profile & About" description="Your name, title, intro, About text, focus areas, links, photo and résumé.">
              <FieldEditor name="profile" value={data.profile as unknown as Json} onChange={v => patch("profile")(v as unknown as PortfolioData["profile"])} onPendingFiles={mergePending} />
            </Panel>
          )}

          {tab === "experience" && (
            <Panel title="Experience" description="Roles shown in the Experience section, top to bottom. Bullet points accept HTML, e.g. <strong>bold</strong>.">
              <FieldEditor name="experience" value={data.experience as unknown as Json} itemTemplate={EXPERIENCE_TEMPLATE} onChange={v => patch("experience")(v as unknown as PortfolioData["experience"])} />
            </Panel>
          )}

          {tab === "projects" && (
            <Panel title="Projects" description="Featured projects appear as large cards; the rest go in the filterable grid.">
              <ProjectsManager projects={data.projects as ProjectEntry[]} onChange={patch("projects")} onPendingFiles={mergePending} />
            </Panel>
          )}

          {tab === "awards" && (
            <Panel title="Awards" description="The first three also appear in the highlights row at the top of the page.">
              <FieldEditor name="awards" value={data.awards as unknown as Json} itemTemplate={AWARD_TEMPLATE} onChange={v => patch("awards")(v as unknown as PortfolioData["awards"])} />
            </Panel>
          )}

          {tab === "skills" && (
            <Panel title="Skills">
              <SkillsManager skills={data.skills} onChange={patch("skills")} />
            </Panel>
          )}

          {tab === "education" && (
            <Panel title="Education">
              <FieldEditor name="education" value={data.education as unknown as Json} onChange={v => patch("education")(v as unknown as PortfolioData["education"])} />
            </Panel>
          )}

          {tab === "json" && (
            <Panel title="Raw JSON" description="Edit anything directly, including fields that have no form. Apply updates your draft.">
              <textarea
                spellCheck={false}
                className="h-[65vh] w-full rounded-xl border border-zinc-700 bg-zinc-900 p-4 font-mono text-xs leading-5 text-zinc-200 focus:border-sky-500 focus:outline-none"
                value={jsonText}
                onChange={e => setJsonText(e.target.value)}
              />
              {jsonError && <StatusBanner status={{ kind: "err", msg: jsonError }} />}
              <div className="flex gap-2">
                <button onClick={applyJson} className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-200">Apply</button>
                <button onClick={() => setJsonText(JSON.stringify(data, null, 2))} className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800">Reset</button>
              </div>
            </Panel>
          )}

          {tab === "publish" && (
            <Panel title="Save & Publish">
              <StatusBanner status={status} />
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                  <h3 className="flex items-center gap-2 font-semibold"><Github className="h-4 w-4" /> Publish to the live site</h3>
                  <p className="text-sm text-zinc-400">
                    Commits your changes{pending.length ? ` and ${pending.length} new image(s)` : ""} to GitHub. The site rebuilds automatically in about a minute.
                  </p>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Branch</label>
                    <input className="w-40 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-sm text-white" value={branch} onChange={e => setBranch(e.target.value)} />
                  </div>
                  {!hasToken && (
                    <button
                      onClick={() => setConnecting(true)}
                      className="flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
                    >
                      <Github className="h-4 w-4" /> Connect GitHub token
                    </button>
                  )}
                  <button
                    onClick={publish}
                    disabled={status.kind === "busy" || (!isDraft && !pending.length)}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /> {isDraft || pending.length ? "Publish changes" : "Nothing to publish"}
                  </button>
                </div>

                <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5">
                  <h3 className="font-semibold">Other actions</h3>
                  {IS_DEV && (
                    <button onClick={saveLocal} className="flex w-full items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800">
                      <Save className="h-4 w-4" /> Save to local file (dev only)
                    </button>
                  )}
                  <button onClick={downloadBackup} className="flex w-full items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800">
                    <Download className="h-4 w-4" /> Download JSON backup
                  </button>
                  <button
                    disabled={!isDraft}
                    onClick={() => confirm("Discard all unpublished changes and go back to the live version?") && discardDraft()}
                    className="flex w-full items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                  >
                    <RotateCcw className="h-4 w-4" /> Discard unpublished changes
                  </button>
                  <p className="text-xs text-zinc-500">
                    Drafts are saved automatically in this browser, so you can close the tab and continue later.
                    {` Published version has ${publishedData.projects.length} projects and ${publishedData.sections.length} sections.`}
                  </p>
                </div>
              </div>
            </Panel>
          )}
        </main>
      </div>
    </div>
  );
}
