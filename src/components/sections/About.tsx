"use client";
import { useSectionMotion } from "@/hooks/useSectionMotion";
import { useTheme } from "@/hooks/useTheme";
import { AboutContent } from "./AboutContent";

const headingGradients: Record<string, string> = {
  cyberpunk: "from-pink-500 via-yellow-300 to-cyan-400",
  ethereal: "from-pink-400 to-indigo-400",
  horizon: "from-amber-100 via-orange-300 to-rose-300",
  mirage: "from-cyan-500 via-teal-400 to-purple-500",
  default: "from-primary to-accent",
};

export function About({ headingAs = "h1" }: { headingAs?: "h1" | "h2" }) {
  const { theme } = useTheme();
  const headingGradient = headingGradients[theme.name] || headingGradients.default;
  const sectionRef = useSectionMotion();

  return (
    <section
      ref={sectionRef}
      data-section="about"
      className="mx-auto w-full max-w-7xl px-4 py-16"
      aria-label="About section"
    >
      <AboutContent
        headingGradient={headingGradient}
        headingAs={headingAs}
      />
    </section>
  );
}
