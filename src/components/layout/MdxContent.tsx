import { run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";

const components = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1
      className="mt-12 mb-6 font-bold text-4xl"
      {...props}
    />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="mt-10 mb-3 scroll-mt-24 text-balance font-bold text-2xl tracking-tight"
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
      className="text-pretty leading-relaxed [&+p]:mt-4"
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
      className="my-4 ml-5 list-disc space-y-2 marker:text-primary"
      {...props}
    />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className="my-4 ml-5 list-decimal space-y-2 marker:font-semibold"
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
    <div className="my-6 w-full overflow-x-auto">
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
      className="border bg-muted px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right"
      {...props}
    />
  ),
  td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right"
      {...props}
    />
  ),
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
    <pre
      className="my-6 overflow-x-auto rounded-lg border bg-muted p-4 text-sm [&>code]:p-0 [&>code]:font-normal"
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

/** Only evaluate trusted, Velite-compiled content during static rendering or story loading. */
export async function renderMdx(code: string) {
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url });
  return (
    <div className="prose mx-auto max-w-[68ch] wrap-anywhere leading-7 sm:text-lg">
      <Content components={components} />
    </div>
  );
}
