import { existsSync, statSync } from "node:fs";
import path from "node:path";
import readingTime from "reading-time";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import { defineCollection, defineConfig, s } from "velite";

// --- Reusable Schemas ---

const basePostSchema = s.object({
  title: s.string().min(1),
  date: s.string().transform((str) => new Date(str)),
  tags: s.array(s.string()).min(1),
  description: s.string().optional(),
  cover: s.string().optional(),
  content: s.raw(),
  path: s.path(),
});

const experienceSchema = s.object({
  title: s.string(),
  company: s.string(),
  period: s.string(),
  description: s.string(),
  tags: s.array(s.string()).optional(),
  type: s.literal("work").default("work"),
});

const educationSchema = s.object({
  title: s.string(),
  institution: s.string(),
  period: s.string(),
  description: s.string(),
  type: s.literal("education").default("education"),
});

// --- Schema for Individual Skills ---
const skillSchema = s.object({
  name: s.string(),
  iconPath: s.string(),
  // Use an enum for consistent proficiency levels
  level: s.enum(["Proficient", "Experienced", "Familiar"]),
  // A list of 3 key competencies for the hover state
  keyCompetencies: s.array(s.string()).min(3).max(3),
  // In-depth details for the expanded (clicked) state
  details: s.string(),
  // Link to projects where this skill was used
  projectSlugs: s.array(s.string()).default([]),

  // --- NEW OPTIONAL FIELDS for the expanded view ---
  rationale: s.string().optional(),
  highlights: s.array(s.string()).optional(),
  ecosystem: s.array(s.string()).optional(),
});

// --- Content Collections ---

const projects = defineCollection({
  name: "Project",
  pattern: "projects/**/*.mdx",
  schema: basePostSchema
    .extend({
      repository: s.string().url().optional(),
      liveUrl: s.string().url().optional(),
    })
    .transform((data) => {
      /*
       * The MDX body is deliberately not part of the collection.
       *
       * Client components (the project list, the home preview, the expertise modal) import this
       * collection too, and bundlers cannot drop object properties: shipping `content` here put
       * every project's MDX source in the browser, several times over, though only the server
       * detail page renders it. It is read from disk there instead. `readingTime` is computed
       * while the body is still in hand.
       */
      const { content, ...rest } = data;
      const slug = data.path.replace(/^projects\//, "");
      // A missing or 0-byte cover is worse than none: next/image requests it, gets a 400 and
      // falls back anyway. Treat it as absent so the placeholder renders directly; a real file
      // appearing later brings the cover back on the next build.
      const coverFile = data.cover ? path.join(process.cwd(), "public", data.cover) : null;
      const coverIsReal = coverFile ? existsSync(coverFile) && statSync(coverFile).size > 0 : false;
      return {
        ...rest,
        cover: coverIsReal ? data.cover : undefined,
        slug,
        // Lowercase is canonical: generateStaticParams emits slug.toLowerCase(), and with
        // dynamicParams = false any other casing is a 404. Sitemap/RSS/metadata all use this url.
        url: `/projects/${slug.toLowerCase()}`,
        readingTime: readingTime(content).text,
      };
    }),
});

/*
 * The MDX bodies, compiled by Velite itself.
 *
 * A separate collection so the compiled code stays out of the `projects` data that client
 * components import. Only the project detail page reads this one.
 */
const projectBodies = defineCollection({
  name: "ProjectBody",
  pattern: "projects/**/*.mdx",
  schema: s
    .object({
      path: s.path(),
      body: s.mdx({
        rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
      }),
    })
    .transform((data) => ({
      slug: data.path.replace(/^projects\//, ""),
      body: data.body,
    })),
});

// --- Singleton Collections ---

const bio = defineCollection({
  name: "Bio",
  pattern: "bio/index.yml",
  single: true,
  schema: s.object({
    name: s.string(),
    title: s.string(),
    tagline: s.string(),
    summary: s.string(),
    location: s.string(),
    email: s.string().email(),
    social: s.object({
      github: s.string().url(),
      linkedin: s.string().url(),
      instagram: s.string().url(),
    }),
  }),
});

const resume = defineCollection({
  name: "Resume",
  pattern: "resume/index.yml",
  single: true,
  schema: s
    .object({
      history: s.array(s.union([experienceSchema, educationSchema])),
    })
    .transform((data) => {
      const getStartDate = (period: string) => {
        const year = period.match(/\b\d{4}\b/);
        const month = period.match(/^[a-zA-Z]+/);
        return year && month ? new Date(`${month[0]} 1, ${year[0]}`) : new Date(0);
      };
      const sortedHistory = [...data.history].sort((a, b) => {
        return getStartDate(b.period).getTime() - getStartDate(a.period).getTime();
      });
      return { ...data, history: sortedHistory };
    }),
});

// --- Expertise Collection ---
const expertise = defineCollection({
  name: "Expertise",
  pattern: "expertise/index.yml",
  single: true,
  schema: s.object({
    categories: s.array(
      s.object({
        name: s.string(),
        // A string to map to a Lucide icon component in the frontend
        icon: s.string(),
        skills: s.array(skillSchema),
      })
    ),
  }),
});

// --- Final Exported Configuration ---
export default defineConfig({
  root: "src/content",
  collections: {
    projects,
    projectBodies,
    bio,
    resume,
    expertise,
  },
});
