import { useEffect, type ComponentType } from "react";
import { useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Projects from "@/components/Projects";
import Awards from "@/components/Awards";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import CustomSection from "@/components/CustomSection";
import Footer from "@/components/Footer";
import type { SectionProps } from "@/components/SectionHeading";
import { usePortfolio } from "@/context/PortfolioContext";
import { visibleSections } from "@/lib/portfolio";

const RENDERERS: Record<string, ComponentType<SectionProps>> = {
  hero: Hero,
  about: About,
  experience: Experience,
  projects: Projects,
  awards: Awards,
  skills: Skills,
  contact: Contact,
  text: CustomSection,
  cards: CustomSection,
  timeline: CustomSection,
};

const Index = () => {
  const location = useLocation();
  const data = usePortfolio();

  // Coming back from a project page: scroll to the section that was requested.
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (target) {
      requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView());
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        {visibleSections(data).map(({ section, index }) => {
          const Renderer = RENDERERS[section.type];
          return Renderer ? <Renderer key={section.id} section={section} index={index} /> : null;
        })}
      </main>
      <Footer />
    </div>
  );
};

export default Index;
