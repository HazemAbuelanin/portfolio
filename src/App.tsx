import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Link, Routes, Route, useLocation } from "react-router-dom";
import { PortfolioProvider, usePortfolioStore } from "@/context/PortfolioContext";
import Index from "./pages/Index";
import ProjectDetail from "./pages/ProjectDetail";
import Blog from "./pages/Blog";
import NotFound from "./pages/NotFound";
import AutoScroll from "./components/AutoScroll";

// Loaded only when /admin is opened, so visitors never download the admin code.
const Admin = lazy(() => import("./pages/Admin"));

const queryClient = new QueryClient();

/** Shown only in the owner's browser while unpublished admin edits exist. */
function DraftBanner() {
  const { isDraft } = usePortfolioStore();
  const { pathname } = useLocation();
  if (!isDraft || pathname.startsWith("/admin")) return null;
  return (
    <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full border border-amber-400/30 bg-zinc-900 px-4 py-2 text-xs text-amber-200 shadow-2xl">
      Previewing unpublished changes
      <Link to="/admin" className="font-medium text-white underline underline-offset-2">Open admin</Link>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AutoScroll />
      <PortfolioProvider>
        <BrowserRouter basename="/portfolio">
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/project/:slug" element={<ProjectDetail />} />
            <Route path="/blog/:slug" element={<Blog />} />
            <Route
              path="/admin"
              element={
                <Suspense fallback={<div className="min-h-screen bg-zinc-950" />}>
                  <Admin />
                </Suspense>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <DraftBanner />
        </BrowserRouter>
      </PortfolioProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
