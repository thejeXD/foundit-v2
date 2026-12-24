import type { MetadataRoute } from "next";

const SITE_URL = "https://foundit-v2.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/items", "/items/", "/about", "/faq"],
        disallow: ["/admin", "/admin/", "/dashboard", "/settings", "/inbox"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
