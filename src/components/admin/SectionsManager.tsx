import { useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Eye, EyeOff, LayoutList, Plus, Rows3, Trash2, Type } from "lucide-react";
import type { CustomItem, CustomSectionType, Section } from "@/lib/types";
import { BUILT_IN_SECTION_TYPES } from "@/lib/types";
import FieldEditor, { type Json } from "./FieldEditor";
import type { PendingFile } from "./ImageUploader";

interface Props {
  sections: Section[];
  onChange: (sections: Section[]) => void;
  onPendingFiles?: (files: PendingFile[]) => void;
  /** Jump to the tab that edits a built-in section's content. */
  onOpenTab?: (tab: string) => void;
}

const EMPTY_ITEM: CustomItem = { title: "", subtitle: "", meta: "", body: "", image: "", link: "", tags: [] };

const CONTENT_TAB: Record<string, { tab: string; label: string }> = {
  hero: { tab: "profile", label: "Profile" },
  about: { tab: "profile", label: "Profile" },
  experience: { tab: "experience", label: "Experience" },
  projects: { tab: "projects", label: "Projects" },
  awards: { tab: "awards", label: "Awards" },
  skills: { tab: "skills", label: "Skills" },
  contact: { tab: "profile", label: "Profile" },
};

const NEW_TYPES: { type: CustomSectionType; label: string; hint: string; Icon: typeof Type }[] = [
  { type: "text", label: "Text", hint: "Heading and paragraphs", Icon: Type },
  { type: "cards", label: "Cards", hint: "Grid of cards with image, text and link", Icon: LayoutList },
  { type: "timeline", label: "Timeline", hint: "Dated entries, like Experience", Icon: Rows3 },
];

const isBuiltIn = (s: Section) => (BUILT_IN_SECTION_TYPES as readonly string[]).includes(s.type);

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "section";

export default function SectionsManager({ sections, onChange, onPendingFiles, onOpenTab }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const update = (id: string, next: Section) => onChange(sections.map(s => (s.id === id ? next : s)));
  const moveBy = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= sections.length) return;
    const copy = [...sections];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  };

  const addSection = (type: CustomSectionType) => {
    const title = newTitle.trim() || NEW_TYPES.find(t => t.type === type)!.label;
    let id = slugify(title);
    while (sections.some(s => s.id === id)) id += "-2";
    const section: Section = {
      id,
      type,
      visible: true,
      navLabel: title,
      eyebrow: title,
      title,
      description: "",
      ...(type === "text" ? { paragraphs: ["Write something here. <strong>HTML</strong> is allowed."] } : { items: [{ ...EMPTY_ITEM, title: "First item" }] }),
    };
    // Insert before Contact if it exists, so Contact stays last.
    const contactIdx = sections.findIndex(s => s.type === "contact");
    const at = contactIdx === -1 ? sections.length : contactIdx;
    onChange([...sections.slice(0, at), section, ...sections.slice(at)]);
    setAdding(false);
    setNewTitle("");
    setOpen(id);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4 text-sm text-zinc-300">
        Reorder, hide or rename the sections of your home page, or add new ones. Each section's title, label and menu
        name are edited here. Built-in sections get their content from the other tabs.
      </div>

      <ol className="space-y-2">
        {sections.map((s, i) => {
          const builtIn = isBuiltIn(s);
          const expanded = open === s.id;
          const headingFields: Record<string, Json> = {
            navLabel: s.navLabel ?? "",
            eyebrow: s.eyebrow ?? "",
            title: s.title ?? "",
            description: s.description ?? "",
          };
          return (
            <li key={s.id} className={`rounded-xl border bg-zinc-900 ${s.visible ? "border-zinc-700" : "border-zinc-800 opacity-60"}`}>
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button onClick={() => setOpen(expanded ? null : s.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  {expanded ? <ChevronDown className="h-4 w-4 text-zinc-500" /> : <ChevronRight className="h-4 w-4 text-zinc-500" />}
                  <span className="truncate font-medium text-white">{s.type === "hero" ? "Intro" : s.title || s.navLabel || s.id}</span>
                  <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${builtIn ? "bg-zinc-800 text-zinc-400" : "bg-violet-500/15 text-violet-300"}`}>
                    {builtIn ? s.type : `custom · ${s.type}`}
                  </span>
                </button>
                <button
                  onClick={() => update(s.id, { ...s, visible: !s.visible })}
                  className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  title={s.visible ? "Hide section" : "Show section"}
                >
                  {s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button onClick={() => moveBy(i, -1)} disabled={i === 0} className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30" aria-label="Move up">
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button onClick={() => moveBy(i, 1)} disabled={i === sections.length - 1} className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30" aria-label="Move down">
                  <ChevronDown className="h-4 w-4" />
                </button>
                {!builtIn && (
                  <button
                    onClick={() => confirm(`Delete the "${s.title || s.id}" section?`) && onChange(sections.filter(x => x.id !== s.id))}
                    className="rounded p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Delete section"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {expanded && (
                <div className="space-y-6 border-t border-zinc-800 p-4">
                  {s.type === "hero" ? (
                    <p className="text-sm text-zinc-400">The intro at the top of the page. Its text comes from the Profile tab.</p>
                  ) : (
                    <FieldEditor
                      name="section"
                      value={headingFields}
                      onChange={v => update(s.id, { ...s, ...(v as Partial<Section>) })}
                    />
                  )}

                  {s.type === "text" && (
                    <div>
                      <p className="mb-2 text-xs font-medium text-zinc-400">Paragraphs <span className="text-zinc-600">HTML allowed</span></p>
                      <FieldEditor name="paragraphs" value={s.paragraphs ?? []} onChange={v => update(s.id, { ...s, paragraphs: v as string[] })} />
                    </div>
                  )}

                  {(s.type === "cards" || s.type === "timeline") && (
                    <div>
                      <p className="mb-2 text-xs font-medium text-zinc-400">
                        Items <span className="text-zinc-600">({s.type === "timeline" ? "Meta is shown as the date" : "Image and link are optional"})</span>
                      </p>
                      <FieldEditor
                        name="items"
                        value={(s.items ?? []) as unknown as Json}
                        itemTemplate={EMPTY_ITEM as unknown as Json}
                        onChange={v => update(s.id, { ...s, items: v as unknown as CustomItem[] })}
                        onPendingFiles={onPendingFiles}
                      />
                    </div>
                  )}

                  {builtIn && CONTENT_TAB[s.type] && (
                    <button onClick={() => onOpenTab?.(CONTENT_TAB[s.type].tab)} className="text-sm text-sky-400 hover:text-sky-300">
                      Edit this section's content in the {CONTENT_TAB[s.type].label} tab →
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {adding ? (
        <div className="space-y-4 rounded-xl border border-zinc-700 bg-zinc-900 p-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">Section title</label>
            <input
              autoFocus
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
              placeholder="e.g. Publications, Certifications, Volunteering"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {NEW_TYPES.map(({ type, label, hint, Icon }) => (
              <button key={type} onClick={() => addSection(type)} className="rounded-xl border border-zinc-700 p-4 text-left hover:border-sky-500 hover:bg-sky-500/5">
                <Icon className="mb-2 h-5 w-5 text-sky-400" />
                <p className="font-medium text-white">{label}</p>
                <p className="mt-1 text-xs text-zinc-400">{hint}</p>
              </button>
            ))}
          </div>
          <button onClick={() => setAdding(false)} className="text-sm text-zinc-400 hover:text-white">Cancel</button>
        </div>
      ) : (
        <button onClick={() => setAdding(true)} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-zinc-600 px-4 py-3 text-sm text-zinc-300 hover:border-sky-500 hover:text-white">
          <Plus className="h-4 w-4" /> Add a section
        </button>
      )}
    </div>
  );
}
