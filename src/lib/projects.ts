import { projects } from "#velite";

/**
 * A project by slug, case-insensitively.
 *
 * Route slugs are canonical lowercase (see `generateStaticParams` and the Velite `url`), but a
 * hand-typed or old link may carry the original file casing, so the lookup normalizes both sides.
 */
export function getProject(slug: string | undefined) {
  if (!slug) return undefined;
  const wanted = slug.toLowerCase();
  return projects.find((project) => project.slug.toLowerCase() === wanted);
}
