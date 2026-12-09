// src/components/layout/MdxContent.tsx

import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

// You can define custom components to be used inside your MDX files.
// This allows you to style standard HTML elements or create custom interactive components.
const components = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1
      className="mt-12 mb-6 font-bold text-4xl"
      {...props}
    />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mt-8 mb-4 font-bold text-2xl"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="mt-6 mb-4 font-bold text-xl"
      {...props}
    />
  ),
  h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4
      className="mt-4 mb-2 font-semibold text-lg"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p
      className="leading-7 not-first:mt-6"
      {...props}
    />
  ),
  a: (props: React.HTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="text-primary underline hover:no-underline"
      {...props}
    />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className="my-6 ml-6 list-disc [&>li]:mt-2"
      {...props}
    />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className="my-6 ml-6 list-decimal [&>li]:mt-2"
      {...props}
    />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="mt-6 border-l-2 pl-6 italic"
      {...props}
    />
  ),
  img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (!props.src) {
      return null;
    }
    return (
      <span className="my-8 block">
        {/*
          A native <img>: Markdown images carry no dimensions, and next/image requires them.
          Forcing 800x450 stretched every non-16:9 image; `h-auto` keeps the real ratio instead.
        */}
        {/* biome-ignore lint/performance/noImgElement: MDX images have no dimensions for next/image */}
        <img
          src={typeof props.src === "string" ? props.src : ""}
          alt={props.alt ?? ""}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-lg border"
        />
        {props.alt && (
          <figcaption className="mt-2 text-center text-muted-foreground text-sm">
            {props.alt}
          </figcaption>
        )}
      </span>
    );
  },
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr
      className="my-8"
      {...props}
    />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-6 w-full overflow-y-auto">
      <table
        className="w-full"
        {...props}
      />
    </div>
  ),
  tr: (props: React.HTMLAttributes<HTMLTableRowElement>) => (
    <tr
      className="m-0 border-t p-0 even:bg-muted"
      {...props}
    />
  ),
  th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="border px-4 py-2 text-left font-bold [[align=center]]:text-center [[align=right]]:text-right"
      {...props}
    />
  ),
  td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border px-4 py-2 text-left [[align=center]]:text-center[&[align=right]]:text-right"
      {...props}
    />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => (
    <code
      className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono font-semibold text-sm"
      {...props}
    />
  ),
};

interface MdxProps {
  /** Raw MDX source, read from the project's content file at build time. */
  code: string;
}

/**
 * A server-side component for rendering MDX content.
 *
 * It compiles the raw MDX with `next-mdx-remote` at build time (every page that uses it is static),
 * so tables, task lists and autolinks need `remark-gfm`, and heading anchors need the rehype pair.
 */
export function MdxContent({ code }: MdxProps) {
  return (
    <div className="prose dark:prose-invert max-w-none">
      <MDXRemote
        source={code}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
          },
        }}
      />
    </div>
  );
}
