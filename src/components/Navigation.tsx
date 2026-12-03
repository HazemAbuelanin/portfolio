import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePortfolio } from "@/context/PortfolioContext";

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onHome = pathname === "/";
  const portfolio = usePortfolio();
  const NAV_ITEMS = portfolio.sections
    .filter(s => s.visible && s.type !== "hero" && (s.navLabel || s.eyebrow))
    .map(s => ({ id: s.id, label: s.navLabel || s.eyebrow || s.id }));
  const navKey = NAV_ITEMS.map(i => i.id).join(",");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view (home page only).
  useEffect(() => {
    if (!onHome) return;
    const sections = NAV_ITEMS.map(i => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(s => io.observe(s));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onHome, navKey]);

  const goTo = (id: string) => {
    setOpen(false);
    if (onHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: id } });
    }
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open ? "border-b border-white/5 bg-zinc-950/95" : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6" aria-label="Main">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group flex items-center gap-3"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5 font-mono text-xs font-medium text-white transition-colors group-hover:border-primary/50 group-hover:text-primary">
            HA
          </span>
          <span className="hidden text-sm font-medium text-white sm:block">{portfolio.profile.name}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => goTo(item.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm transition-colors",
                active === item.id && onHome ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          className="rounded-lg p-2 text-zinc-300 hover:bg-white/5 hover:text-white md:hidden"
          onClick={() => setOpen(o => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/5 px-6 pb-6 pt-2 md:hidden">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => goTo(item.id)}
              className="block w-full py-3 text-left text-base text-zinc-300 hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
