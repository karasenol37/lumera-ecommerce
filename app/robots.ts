import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  const allowList = ["/", "/api/merchant-feed.xml"];

  const disallowList = [
    "/admin/",
    "/admin",
    "/api/",
    "/account/",
    "/account",
    "/cart",
    "/checkout",
    "/login",
    "/register",
    "/odeme-basarili",
    "/odeme-basarisiz",
    "/order-success",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: allowList,
        disallow: disallowList,
      },
      {
        userAgent: "Googlebot",
        allow: allowList,
        disallow: disallowList,
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/", "/urun-gorseli/", "/images/", "/uploads/"],
        disallow: ["/admin/", "/account/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
