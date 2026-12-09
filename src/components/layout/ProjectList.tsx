import { projects } from "#velite";
import { ProjectCard } from "./ProjectCard";

/**
 * The projects index.
 *
 * A server component: the grid has no interactivity of its own. The card is the client island
 * (its icon buttons), and the cover `sizes` matches this page's max-w-5xl two-column grid.
 */
export function ProjectList() {
  /* Copy before sorting: `sort` mutates, and `projects` is a shared Velite content array. */
  const sortedProjects = [...projects].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
      {sortedProjects.map((project) => (
        <ProjectCard
          key={project.slug}
          project={project}
          sizes="(min-width: 1024px) 496px, (min-width: 640px) 50vw, 100vw"
        />
      ))}
    </div>
  );
}
