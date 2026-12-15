import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Generated rather than a static `public/robots.txt`, so the sitemap URL follows `SITE_URL`
 * instead of hardcoding the production domain.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    /*
     * Discovery for every released portfolio. A sub-path robots.txt is ignored by crawlers,
     * so the root file is the only place the downstream sitemaps can be declared.
     */
    sitemap: [
      `${SITE_URL}/sitemap.xml`,
      `${SITE_URL}/arcadia/sitemap.xml`,
      `${SITE_URL}/verse/sitemap.xml`,
    ],
  };
}
