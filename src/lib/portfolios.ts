/**
 * The public portfolio family.
 *
 * Only public destinations belong here. The private Verse authoring application is a separate
 * origin and must never be referenced from this site's interface, configuration or bundle.
 */
export interface Portfolio {
  name: string;
  /** Canonical public URL, served through this site's gateway. */
  href: string;
  /** Used only when the canonical route cannot be reached. */
  fallback?: string;
  /** The portfolio this site is. */
  active?: boolean;
  /** One line for the switcher's preview pane. */
  blurb: string;
}

export const PORTFOLIOS: readonly Portfolio[] = [
  {
    name: "Lys",
    href: "https://divijganjoo.me/",
    active: true,
    blurb: "The main portfolio: projects, skills and contact.",
  },
  {
    name: "Arcadia",
    href: "https://divijganjoo.me/arcadia",
    fallback: "https://arcadia-web.divijganjoo2003.workers.dev/arcadia/",
    blurb: "Games and interactive experiments.",
  },
  {
    name: "Verse",
    href: "https://divijganjoo.me/verse",
    fallback: "https://verse.divijganjoo2003.workers.dev/verse",
    blurb: "Long-form writing and published work.",
  },
];
