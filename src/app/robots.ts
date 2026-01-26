import { MetadataRoute } from "next";
import { getSeoSettings } from "@/lib/get-seo-settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const seo = await getSeoSettings();
  const baseUrl = seo.siteUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/checkout",
          "/cart",
          "/wishlist",
          "/*?*", // Disallow query parameters (except explicitly allowed)
        ],
      },
      {
        userAgent: "Googlebot",
        allow: [
          "/",
          "/shop?category=*",
          "/shop?search=*",
        ],
        disallow: [
          "/admin/",
          "/api/",
          "/checkout",
          "/cart",
          "/wishlist",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
