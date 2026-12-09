import { projects } from "#velite";
import { ROUTES } from "@/lib/routes";
import { SITE_URL } from "@/lib/site";

// Velite data is fixed at build time and there is no request data here, so the output is static.
export const dynamic = "force-static";

const escapeXml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[ch] ?? ch
  );

export async function GET() {
  const site = SITE_URL;
  const urls = [
    ...[ROUTES.home, ROUTES.about, ROUTES.projects, ROUTES.blog, ROUTES.contact].map(
      (route) => site + route
    ),
    ...projects.map((p) => site + p.url),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `<url><loc>${escapeXml(u)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`
    )
    .join("\n")}\n</urlset>`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
