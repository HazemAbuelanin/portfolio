import { useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Copy, Plus, Trash2, X } from "lucide-react";
import ImageUploader, { type PendingFile } from "./ImageUploader";

/**
 * Generic editor for any JSON value. It picks a control from the value's shape and key name:
 * text inputs, multi-line text, toggles, tag chips, image uploaders, and add/remove/reorder
 * lists of nested objects. This is what lets the admin panel edit every part of the site data.
 */

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

interface Common {
  onPendingFiles?: (files: PendingFile[]) => void;
  /** Keys shown but not editable (e.g. a section's type). */
  readOnlyKeys?: string[];
  /** Keys not shown at all. */
  hiddenKeys?: string[];
  /** Template used when adding an item to an array of objects. */
  itemTemplate?: Json;
}

const LONG_TEXT = /(html|paragraph|bio|description|body|points|goals|detail|summary|about)/i;
const CHIPS = /^(tags|skills|interests|keywords|technologies)$/i;
const IMAGE = /(image|photo|avatar|logo)$/i;

export const humanize = (key: string) =>
  key
    .replace(/Html$/, " (HTML)")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, c => c.toUpperCase());

const inputCls =
  "w-full rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none";

/** An empty value with the same shape, used for "Add item". */
export function blankLike(v: Json): Json {
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)]));
  if (typeof v === "boolean") return false;
  if (typeof v === "number") return 0;
  if (v === null) return null;
  return "";
}

function itemSummary(item: Json, i: number): string {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    for (const k of ["title", "cardTitle", "role", "name", "degree", "label", "rank"]) {
      const v = item[k];
      if (typeof v === "string" && v.trim()) {
        const extra = ["company", "event", "subtitle"].map(x => item[x]).find(x => typeof x === "string" && x);
        return extra ? `${v} · ${extra}` : v;
      }
    }
  }
  return `Item ${i + 1}`;
}

function TextField({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) {
  const long = LONG_TEXT.test(name) || value.length > 90 || value.includes("<");
  if (!long) return <input className={inputCls} value={value} onChange={e => onChange(e.target.value)} />;
  const rows = Math.min(14, Math.max(3, Math.ceil(value.length / 90)));
  return (
    <textarea
      className={`${inputCls} ${/html/i.test(name) || value.includes("<") ? "font-mono text-xs leading-5" : "leading-6"}`}
      rows={rows}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  );
}

function Chips({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState("");
  const add = () => {
    const parts = input.split(",").map(s => s.trim()).filter(s => s && !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setInput("");
  };
  return (
    <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-2">
      <div className="flex flex-wrap gap-1.5">
        {value.map((chip, i) => (
          <span key={chip + i} className="inline-flex items-center gap-1 rounded-md bg-zinc-700 px-2 py-1 text-xs text-zinc-100">
            {chip}
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-zinc-400 hover:text-red-400" aria-label={`Remove ${chip}`}>
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          className="min-w-[160px] flex-1 bg-transparent px-1 py-1 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          placeholder="Type and press Enter (commas add several)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter") { e.preventDefault(); add(); }
            if (e.key === "Backspace" && !input && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={add}
        />
      </div>
    </div>
  );
}

function ItemToolbar({ i, n, onMove, onDuplicate, onDelete }: {
  i: number; n: number; onMove: (d: number) => void; onDuplicate?: () => void; onDelete: () => void;
}) {
  const btn = "rounded p-1.5 text-zinc-400 hover:bg-zinc-700 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button type="button" className={btn} disabled={i === 0} onClick={() => onMove(-1)} aria-label="Move up"><ChevronUp className="h-4 w-4" /></button>
      <button type="button" className={btn} disabled={i === n - 1} onClick={() => onMove(1)} aria-label="Move down"><ChevronDown className="h-4 w-4" /></button>
      {onDuplicate && <button type="button" className={btn} onClick={onDuplicate} aria-label="Duplicate"><Copy className="h-4 w-4" /></button>}
      <button
        type="button"
        className="rounded p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-400"
        onClick={() => confirm("Delete this item?") && onDelete()}
        aria-label="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

const move = <T,>(arr: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
};

function StringList({ name, value, onChange }: { name: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex-1">
            <TextField name={name} value={s} onChange={v => onChange(value.map((x, j) => (j === i ? v : x)))} />
          </div>
          <ItemToolbar i={i} n={value.length} onMove={d => onChange(move(value, i, d))} onDelete={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ""])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-zinc-600 px-3 py-1.5 text-xs text-zinc-300 hover:border-sky-500 hover:text-white">
        <Plus className="h-3.5 w-3.5" /> Add
      </button>
    </div>
  );
}

function ObjectList({ name, value, onChange, ...common }: Common & { name: string; value: Json[]; onChange: (v: Json[]) => void }) {
  const [open, setOpen] = useState<number | null>(value.length === 1 ? 0 : null);
  const template = common.itemTemplate ?? (value[0] !== undefined ? blankLike(value[0]) : {});
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={i} className="rounded-xl border border-zinc-700/80 bg-zinc-900/60">
          <div className="flex items-center gap-2 px-3 py-2">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm text-zinc-100">
              {open === i ? <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" /> : <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />}
              <span className="truncate">{itemSummary(item, i)}</span>
            </button>
            <ItemToolbar
              i={i}
              n={value.length}
              onMove={d => { onChange(move(value, i, d)); setOpen(open === i ? i + d : open); }}
              onDuplicate={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}
              onDelete={() => { onChange(value.filter((_, j) => j !== i)); setOpen(null); }}
            />
          </div>
          {open === i && (
            <div className="border-t border-zinc-700/80 p-4">
              <FieldEditor name={name} value={item} onChange={v => onChange(value.map((x, j) => (j === i ? v : x)))} {...common} itemTemplate={undefined} />
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => { onChange([...value, structuredClone(template)]); setOpen(value.length); }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-zinc-600 px-3 py-2 text-sm text-zinc-300 hover:border-sky-500 hover:text-white"
      >
        <Plus className="h-4 w-4" /> Add {humanize(name).replace(/s$/, "").toLowerCase() || "item"}
      </button>
    </div>
  );
}

export default function FieldEditor({ name, value, onChange, ...common }: Common & {
  name: string;
  value: Json;
  onChange: (v: Json) => void;
}) {
  // Images
  if (typeof value === "string" && IMAGE.test(name)) {
    return (
      <ImageUploader
        single
        label=""
        images={value ? [value] : []}
        onImagesChange={paths => onChange(paths[0] ?? "")}
        onPendingFiles={common.onPendingFiles}
      />
    );
  }
  if (Array.isArray(value) && /^images$/i.test(name) && value.every(v => typeof v === "string")) {
    return <ImageUploader label="" images={value as string[]} onImagesChange={onChange} onPendingFiles={common.onPendingFiles} />;
  }

  if (typeof value === "string") return <TextField name={name} value={value} onChange={onChange} />;
  if (value === null) return <input className={inputCls} value="" placeholder="(empty)" onChange={e => onChange(e.target.value || null)} />;
  if (typeof value === "number") return <input type="number" className={inputCls} value={value} onChange={e => onChange(Number(e.target.value))} />;
  if (typeof value === "boolean") {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 rounded-full transition-colors ${value ? "bg-sky-500" : "bg-zinc-700"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${value ? "left-[22px]" : "left-0.5"}`} />
      </button>
    );
  }

  if (Array.isArray(value)) {
    const allStrings = value.every(v => typeof v === "string");
    const looksLikeObjects = value.length > 0 ? !allStrings : common.itemTemplate !== undefined && typeof common.itemTemplate === "object";
    if (!looksLikeObjects) {
      return CHIPS.test(name)
        ? <Chips value={value as string[]} onChange={onChange} />
        : <StringList name={name} value={value as string[]} onChange={onChange} />;
    }
    return <ObjectList name={name} value={value} onChange={onChange} {...common} />;
  }

  // Object: one labelled field per key
  const entries = Object.entries(value).filter(([k]) => !common.hiddenKeys?.includes(k));
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {entries.map(([k, v]) => {
        const wide = typeof v !== "string" || LONG_TEXT.test(k) || (v as string).length > 60 || IMAGE.test(k);
        const readOnly = common.readOnlyKeys?.includes(k);
        return (
          <div key={k} className={wide ? "md:col-span-2" : ""}>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              {humanize(k)}
              {typeof v === "string" && /html/i.test(k) && <span className="ml-2 text-zinc-600">HTML allowed</span>}
            </label>
            {readOnly ? (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 font-mono text-xs text-zinc-500">{String(v)}</div>
            ) : (
              <FieldEditor name={k} value={v} onChange={nv => onChange({ ...value, [k]: nv })} {...common} itemTemplate={undefined} />
            )}
          </div>
        );
      })}
    </div>
  );
}
