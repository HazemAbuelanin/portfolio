import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import published from "@/data/portfolioData.json";
import type { PortfolioData } from "@/lib/types";

/**
 * Site data store.
 *
 * Visitors always get the published data bundled from src/data/portfolioData.json.
 * The admin panel edits a *draft* kept in this browser's localStorage, so the owner
 * can preview unpublished changes on the real site before publishing them.
 */

const DRAFT_KEY = "portfolio_draft_v1";
export const publishedData = published as unknown as PortfolioData;

interface PortfolioContextValue {
  data: PortfolioData;
  isDraft: boolean;
  setData: (updater: PortfolioData | ((d: PortfolioData) => PortfolioData)) => void;
  discardDraft: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function loadDraft(): PortfolioData | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    // Once the draft has been published and deployed, it is no longer needed.
    if (raw === JSON.stringify(publishedData)) {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return JSON.parse(raw) as PortfolioData;
  } catch {
    return null;
  }
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<PortfolioData | null>(loadDraft);

  useEffect(() => {
    if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  }, [draft]);

  const setData = useCallback<PortfolioContextValue["setData"]>(updater => {
    setDraft(prev => {
      const base = prev ?? publishedData;
      const next = typeof updater === "function" ? updater(base) : updater;
      return JSON.stringify(next) === JSON.stringify(publishedData) ? null : next;
    });
  }, []);

  const discardDraft = useCallback(() => setDraft(null), []);

  const value = useMemo(
    () => ({ data: draft ?? publishedData, isDraft: draft !== null, setData, discardDraft }),
    [draft, setData, discardDraft]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolioStore() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolioStore must be used inside <PortfolioProvider>");
  return ctx;
}

/** Read-only access to the current site data. */
export const usePortfolio = () => usePortfolioStore().data;
