"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GithubIcon as Github } from "@/components/icons/GithubIcon";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";

/**
 * The project card, shared by the projects page and the home preview.
 *
 * One overlay link owns the card's main action, and the repository/live controls are real
 * anchors raised above it. The earlier structure nested buttons inside that link and reached
 * the external URLs with `window.open`, which denied them middle-click, copy-address and
 * open-in-new-tab semantics. `sizes` is a prop because the two grids have different widths.
 */
export interface ProjectCardData {
  title: string;
  url: string;
  description?: string;
  cover?: string;
  tags: string[];
  repository?: string;
  liveUrl?: string;
}

export function ProjectCard({ project, sizes }: { project: ProjectCardData; sizes: string }) {
  const { title, url, description, cover, tags, repository, liveUrl } = project;

  return (
    <article className="group relative h-full w-full rounded-xl border bg-card text-card-foreground shadow-card transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-card-hover">
      {/*
        The overlay is the card's link. It is a real anchor with an accessible name, and the
        content above it is pointer-transparent so a click anywhere on the card reaches it.
      */}
      <Link
        href={url}
        aria-label={`View project ${title}`}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
      />

      <div className="pointer-events-none relative z-10 flex h-full flex-col">
        <div className="relative h-48 w-full overflow-hidden rounded-t-xl">
          <ProjectCover
            cover={cover}
            title={title}
            sizes={sizes}
          />
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="mb-2 font-semibold text-xl transition-colors group-hover:text-primary">
            {title}
          </h3>
          <p className="line-clamp-3 grow text-muted-foreground text-sm">{description}</p>

          <div className="my-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
              >
                {tag}
              </Badge>
            ))}
          </div>

          <div className="mt-auto flex w-full items-center justify-between">
            <span className="flex items-center font-semibold text-primary text-sm">
              View Case Study <ArrowUpRight className="ml-1 h-4 w-4" />
            </span>
            {/* Above the overlay link, and interactive again. */}
            <div className="pointer-events-auto flex items-center gap-2">
              {repository && (
                <a
                  href={repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View source code for ${title}`}
                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                >
                  <Github
                    aria-hidden="true"
                    focusable="false"
                    className="h-5 w-5"
                  />
                </a>
              )}
              {liveUrl && (
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View live site for ${title}`}
                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                >
                  <ArrowUpRight
                    aria-hidden="true"
                    focusable="false"
                    className="h-5 w-5"
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/*
 * A project's cover image.
 *
 * The optimiser is what turns the 424 KB source cover into a small modern-format response, so
 * these stay optimised. The placeholder covers are empty files, which the optimiser cannot read;
 * the onError fallback below swaps in the placeholder graphic.
 */
function ProjectCover({ cover, title, sizes }: { cover?: string; title: string; sizes: string }) {
  const [src, setSrc] = useState(cover || "/assets/images/placeholder.svg");

  return (
    <Image
      src={src}
      alt={`Cover image for ${title}`}
      fill
      loading="lazy"
      sizes={sizes}
      className="object-cover transition-transform duration-300 group-hover:scale-105"
      onError={() => {
        if (src !== "/assets/images/placeholder.svg") {
          setSrc("/assets/images/placeholder.svg");
        }
      }}
    />
  );
}
