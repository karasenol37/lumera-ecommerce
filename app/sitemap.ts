import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";
import { getArticles } from "@/lib/services/articlesService";
import { getProductImageUrl } from "@/lib/utils/productImage";

export const revalidate = 3600;

function toAbsoluteImageUrl(rawPath: string | null | undefined, siteUrl: string): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed || trimmed === "/images/no-image.jpg") return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${siteUrl}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  // 1. Static Core Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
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

  // 3. Dynamic Products (with Image Sitemap entries for Googlebot-Image)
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
        image: true,
        updatedAt: true,
        images: {
          select: { url: true },
          orderBy: { id: "asc" },
        },
      },
    });

    for (const prod of products) {
      if (prod.category) {
        categoryNames.add(prod.category);
      }

      const imageSet = new Set<string>();
      const mainImg = toAbsoluteImageUrl(
        getProductImageUrl(prod.image, prod.name, 1),
        siteUrl
      );
      if (mainImg) {
        imageSet.add(mainImg);
      }

      for (let idx = 0; idx < prod.images.length; idx++) {
        const galImg = toAbsoluteImageUrl(
          getProductImageUrl(prod.images[idx]?.url, prod.name, idx + 2),
          siteUrl
        );
        if (galImg) {
          imageSet.add(galImg);
        }
      }

      const productImages = Array.from(imageSet);

      productRoutes.push({
        url: `${siteUrl}/product/${prod.id}`,
        lastModified: prod.updatedAt || now,
        changeFrequency: "weekly",
        priority: 0.9,
        ...(productImages.length > 0 ? { images: productImages } : {}),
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
      const articleImage = toAbsoluteImageUrl(art.image, siteUrl);
      articleRoutes.push({
        url: `${siteUrl}/bilgilendirme/${encodeURIComponent(art.slug)}`,
        lastModified: art.updatedAt ? new Date(art.updatedAt) : now,
        changeFrequency: "monthly",
        priority: 0.7,
        ...(articleImage ? { images: [articleImage] } : {}),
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
