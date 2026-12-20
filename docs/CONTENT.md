# Content

Content is read at build time by [Velite](https://velite.js.org). Nothing here
runs in the browser except the data the components import.

## Collections

| Collection      | Source                            | Notes                                                       |
| --------------- | --------------------------------- | ----------------------------------------------------------- |
| `projects`      | `src/content/projects/*.mdx`      | Frontmatter, reading time, slug and canonical lowercase URL |
| `projectBodies` | the same MDX files                | Compiled MDX (`s.mdx`) for the detail page only             |
| `bio`           | `src/content/bio/index.yml`       | Singleton                                                   |
| `expertise`     | `src/content/expertise/index.yml` | Singleton                                                   |
| `resume`        | `src/content/resume/index.yml`    | Singleton, sorted by start date                             |

Velite emits typed artifacts into `.velite/`, consumed by pages and lists.

## Project MDX pipeline

- The `projects` collection deliberately drops the MDX body: client
  components import it, and bundlers cannot prune object properties.
- `projectBodies` compiles the body with `rehype-slug` and
  `rehype-autolink-headings`, and is imported only by
  `src/app/projects/[slug]/page.tsx`, which is statically generated
  (`dynamicParams = false`).
- The page renders the compiled function body with `run()` from
  `@mdx-js/mdx` through `renderMdx` in `MdxContent.tsx`. The Storybook
  project loaders render the same page. Add a preview in
  `src/components/stories/Projects.stories.tsx` for each new slug.
- The blog is retired: `/blog` is a coming-soon hub and old URLs redirect
  there.

## Adding a project

1. Add `src/content/projects/<Name>.mdx` with the required frontmatter
   (`title`, `description`, `date`, `tags`, optional `cover`, `repository`,
   `liveUrl`).
2. Put the real cover image in `public/assets/images/projects/`. A missing or
   0-byte cover is omitted automatically and the card shows the placeholder.
3. Run `bun run type-check` (it builds content first) and `bun run test:ci`.
