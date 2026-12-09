"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { GithubIcon as Github } from "@/components/icons/GithubIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

/**
 * The project card, shared by the projects page and the home preview.
 *
 * It used to exist in three copies (the list, the preview and the preview's animated twin) that
 * had already drifted: only one of them called preventDefault() on the icon buttons, so clicking
 * one both opened the popup and navigated the card. One implementation removes that class of
 * bug. `sizes` stays a prop because the two grids have different column widths.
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
    <Link
      href={url}
      aria-label={`View project ${title}`}
      className="group hover:-translate-y-1 block h-full w-full transform rounded-xl border bg-card text-card-foreground shadow-card transition-all duration-300 ease-in-out hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70"
    >
      <article className="flex h-full flex-col">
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
            <div className="flex items-center gap-2">
              {/*
                These buttons sit inside the card's <Link>, so they must both stop the click from
                reaching it and cancel the anchor's default navigation.
              */}
              {repository && (
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={`View source code for ${title}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(repository, "_blank", "noopener,noreferrer");
                  }}
                >
                  <Github
                    aria-hidden="true"
                    focusable="false"
                    className="h-5 w-5"
                  />
                </Button>
              )}
              {liveUrl && (
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={`View live site for ${title}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(liveUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <ArrowUpRight
                    aria-hidden="true"
                    focusable="false"
                    className="h-5 w-5"
                  />
                </Button>
              )}
            </div>
          </div>
        </div>
      </article>
    </Link>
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
