import Link from "next/link";
import { projects } from "#velite";
import { ProjectCard } from "@/components/layout/ProjectCard";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/lib/routes";

/**
 * Featured projects on the home page.
 *
 * A server component with a CSS entrance instead of a separate animated twin: the only thing the
 * animated version added was framer-motion wrappers around the same markup, and the site already
 * has reduced-motion-aware CSS animations.
 */
export function ProjectsPreview() {
  const featuredProjects = projects.slice(0, 3);

  return (
    <section
      className="mx-auto w-full max-w-7xl animate-fade-in px-4 py-16"
      data-section="projects-preview"
    >
      <div className="mb-12 text-center">
        <h2 className="font-bold text-4xl">Featured Projects</h2>
        <p className="mt-2 text-lg text-muted-foreground">
          A selection of my work. See what I've been building.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {featuredProjects.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ))}
      </div>

      <div className="mt-16 text-center">
        <Button
          asChild
          size="lg"
        >
          <Link href={ROUTES.projects}>View All Projects</Link>
        </Button>
      </div>
    </section>
  );
}
