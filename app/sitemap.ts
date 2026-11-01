import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";
import { getArticles } from "@/lib/services/articlesService";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  // 1. Static Core Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/bilgilendirme`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/hakkimizda`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/iletisim`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/sozlesmeler/gizlilik-kvkk`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/sozlesmeler/iptal-iade`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/sozlesmeler/mesafeli-satis`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  // 2. Default and Dynamic Categories
  const categoryNames = new Set<string>([
    "Hamak",
    "Lüks Şezlong",
    "Şemsiye Modelleri",
    "Ateş Çukurları",
    "Tamamlayıcı Ürünler",
  ]);

  // 3. Dynamic Products
  const productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        category: true,
        updatedAt: true,
      },
    });

    for (const prod of products) {
      if (prod.category) {
        categoryNames.add(prod.category);
      }
      productRoutes.push({
        url: `${siteUrl}/product/${prod.id}`,
        lastModified: prod.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
  } catch (error) {
    console.error("Error generating product sitemap entries:", error);
  }

  // 4. Informational Articles
  const articleRoutes: MetadataRoute.Sitemap = [];
  try {
    const articles = await getArticles(true);
    for (const art of articles) {
      articleRoutes.push({
        url: `${siteUrl}/bilgilendirme/${encodeURIComponent(art.slug)}`,
        lastModified: art.updatedAt ? new Date(art.updatedAt) : now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch (error) {
    console.error("Error generating article sitemap entries:", error);
  }

  const categoryRoutes: MetadataRoute.Sitemap = Array.from(categoryNames).map(
    (cat) => ({
      url: `${siteUrl}/kategori/${encodeURIComponent(cat)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...productRoutes,
    ...articleRoutes,
  ];
}
