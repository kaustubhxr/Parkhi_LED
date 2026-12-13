import type { MetadataRoute } from "next";
import { COMPANY_INFO } from "@/lib/company";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = COMPANY_INFO.siteUrl.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/*", "/api/*"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
