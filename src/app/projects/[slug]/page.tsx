import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projectBodies, projects } from "#velite";
import { GithubIcon as Github } from "@/components/icons/GithubIcon";
import { renderMdx } from "@/components/layout/MdxContent";
import { ProjectJsonLd } from "@/components/seo/ProjectJsonLd";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getProject } from "@/lib/projects";
import { ROUTES } from "@/lib/routes";
import { absoluteUrl, socialCard } from "@/lib/site";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

// Only the projects compiled by Velite have detail pages.
export const dynamicParams = false;

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};

  const ogImage = project.cover
    ? { url: absoluteUrl(project.cover), alt: project.title }
    : socialCard;

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description || "",
      type: "article",
      url: absoluteUrl(project.url),
      images: [ogImage],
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
  const project = getProject((await params).slug);
  if (!project) notFound();

  const body = projectBodies.find((entry) => entry.slug === project.slug)?.body;
  if (!body) notFound();

  return (
    <div className="container mx-auto max-w-3xl px-5 py-12 md:py-20">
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
        <header className="mb-8 border-b pb-8">
          {project.cover && (
            <div className="mb-8 overflow-hidden rounded-xl border">
              <Image
                src={project.cover}
                alt={`${project.title} cover image`}
                width={1280}
                height={619}
                sizes="(max-width: 768px) 100vw, 728px"
                className="h-auto w-full"
                preload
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
        {await renderMdx(body)}
      </article>
    </div>
  );
}
