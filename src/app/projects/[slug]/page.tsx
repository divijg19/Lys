import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "#velite";
import { GithubIcon as Github } from "@/components/icons/GithubIcon";
import { MdxContent } from "@/components/layout/MdxContent";
import { ProjectJsonLd } from "@/components/seo/ProjectJsonLd";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getProject } from "@/lib/projects";
import { ROUTES } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

interface ProjectPageProps {
  params: { slug: string };
}

/*
 * Only the slugs in `generateStaticParams` exist. Without this, an unknown slug would render on
 * demand -- and the MDX body is read from disk at build time, so it would have nothing to read.
 */
export const dynamicParams = false;

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const project = getProject(
    typeof resolvedParams?.slug === "string" ? resolvedParams.slug : undefined
  );
  if (!project) return {};

  // Covers are optional and some are 0-byte placeholders; only advertise a file that exists and
  // has content, otherwise fall back to the static card.
  const coverFile = project.cover ? path.join(process.cwd(), "public", project.cover) : null;
  const coverIsReal = coverFile ? existsSync(coverFile) && statSync(coverFile).size > 0 : false;
  const ogImage =
    coverIsReal && project.cover ? absoluteUrl(project.cover) : absoluteUrl("/og-image.png");

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description || "",
      type: "article",
      url: absoluteUrl(project.url),
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description || "",
      images: [ogImage],
    },
  };
}

export function generateStaticParams() {
  // Lowercase params are canonical: the Velite `url` is lowercase too, and dynamicParams is off.
  return projects.map((project) => ({ slug: project.slug.toLowerCase() }));
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const resolvedParams = await params;
  const project = getProject(
    typeof resolvedParams?.slug === "string" ? resolvedParams.slug : undefined
  );
  if (!project) notFound();

  // The body is not in the Velite collection (see velite.config.ts): it is read from the content
  // file during the static build. `dynamicParams = false` guarantees this never runs at request
  // time in a deployment that does not carry the source files. Velite's `path` has no extension.
  const source = readFileSync(
    path.join(process.cwd(), "src", "content", `${project.path}.mdx`),
    "utf8"
  );

  return (
    /*
     * Not a `<main>` element. `MainWrapper` in the root layout already renders the page's single
     * `<main>`, and carries its id, aria-label and skip-link target. This was a second, nested
     * `<main>`, which is invalid HTML and splits the landmark.
     */
    <div className="container mx-auto max-w-3xl py-12 md:py-20">
      <article>
        <ProjectJsonLd
          title={project.title}
          description={project.description}
          url={absoluteUrl(project.url)}
          repository={project.repository}
          tags={project.tags}
          image={project.cover ? absoluteUrl(project.cover) : undefined}
        />
        <Link
          href={ROUTES.projects}
          className="mb-8 flex items-center gap-2 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          All Projects
        </Link>
        <header className="mb-8">
          {project.cover && (
            <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-xl border">
              <Image
                src={project.cover}
                alt={`${project.title} cover image`}
                fill
                sizes="(max-width: 768px) 100vw, 75vw"
                className="object-cover"
                priority
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {project.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
              >
                {tag}
              </Badge>
            ))}
          </div>
          <h1 className="mt-4 font-extrabold text-4xl tracking-tight lg:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">{project.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {project.liveUrl && (
              <Button asChild>
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Live Site <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
            {project.repository && (
              <Button
                asChild
                variant="outline"
              >
                <Link
                  href={project.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="mr-2 h-4 w-4" /> View Source
                </Link>
              </Button>
            )}
          </div>
        </header>
        <div className="prose prose-lg dark:prose-invert w-full max-w-none">
          <MdxContent code={source} />
        </div>
      </article>
    </div>
  );
}
