import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import ProductDetailView from "./ProductDetailView";
import RelatedProducts from "./RelatedProducts";
import JsonLd from "@/components/JsonLd";
import {
  getSiteUrl,
  generateProductSchema,
  generateBreadcrumbSchema,
  SITE_NAME,
} from "@/lib/seo";
import { getProductImageUrl } from "@/lib/utils/productImage";
import { getSiteSettings } from "@/lib/services/settingsService";
import { resolveContactPhone } from "@/lib/utils/whatsapp";
import {
  getFallbackReviewsForProduct,
  syncDefaultReviewsToDatabase,
} from "@/lib/data/defaultReviews";

type Props = {
  params: Promise<{ id: string }>;
};

async function findProductByIdOrSlug(idOrSlug: string) {
  const numericId = Number(idOrSlug);
  if (!isNaN(numericId) && numericId > 0) {
    return prisma.product.findUnique({
      where: { id: numericId },
      include: {
        images: { orderBy: { id: "asc" } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  const decodedSlug = decodeURIComponent(idOrSlug);
  return prisma.product.findFirst({
    where: { slug: decodedSlug },
    include: {
      images: { orderBy: { id: "asc" } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await findProductByIdOrSlug(id);

  if (!product) {
    return {
      title: "Ürün Bulunamadı",
    };
  }

  const siteUrl = getSiteUrl();
  const matLower = (product.material || "").toLowerCase();
  const isWood = Boolean(
    matLower.includes("ahşap") ||
      matLower.includes("çam") ||
      matLower.includes("gürgen") ||
      matLower.includes("ladin") ||
      matLower.includes("kestane") ||
      matLower.includes("masif") ||
      matLower.includes("kayın") ||
      matLower.includes("teak") ||
      matLower.includes("iroko")
  );

  const isMetal =
    !isWood &&
    Boolean(
      matLower.includes("çelik") ||
        matLower.includes("metal") ||
        matLower.includes("alüminyum") ||
        matLower.includes("demir") ||
        product.name?.toLowerCase().includes("ateş") ||
        product.category?.toLowerCase().includes("ateş") ||
        product.name?.toLowerCase().includes("metal")
    );

  const cleanDescription =
    product.description
      ?.replace(/<[^>]*>?/gm, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160) ||
    `${product.name} - ${
      isWood
        ? "Premium masif ahşap ve üst düzey işçilikle"
        : isMetal
        ? "Hassas metal işçiliği ve üst düzey zanaatle"
        : "Özel tasarım ve üst düzey işçilikle"
    } üretilen LUMERA koleksiyonu.`;

  const namedImagePath = getProductImageUrl(product.image, product.name, 1);
  const imageUrl = namedImagePath.startsWith("http")
    ? namedImagePath
    : `${siteUrl}${namedImagePath}`;

  const cleanTitle = product.name.replace(/\s+/g, " ").trim();
  const canonicalUrl = `${siteUrl}/product/${product.id}`;

  return {
    title: `${cleanTitle} - ${
      isMetal ? "Hassas Metal İşçiliği" : "Masif Ahşap Tasarım"
    }`,
    description: cleanDescription,
    keywords: [
      cleanTitle,
      product.category,
      isMetal ? "metal işçiliği" : "masif ahşap",
      isMetal ? "ateş çukuru" : "lüks bahçe mobilyası",
      "el yapımı",
      "lumera",
      ...(product.material ? [product.material] : []),
    ].filter(Boolean),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${cleanTitle} | ${SITE_NAME}`,
      description: cleanDescription,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "tr_TR",
      type: "article",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 800,
          alt: cleanTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cleanTitle} | ${SITE_NAME}`,
      description: cleanDescription,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  const initialProduct = await findProductByIdOrSlug(id);
  if (!initialProduct) {
    notFound();
  }

  const productId = initialProduct.id;
  await syncDefaultReviewsToDatabase(productId);

  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
    include: {
      images: { orderBy: { id: "asc" } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  if (!product.reviews || product.reviews.length === 0) {
    product.reviews = getFallbackReviewsForProduct(productId) as any;
  }

  const [relatedProducts, siteSettings] = await Promise.all([
    prisma.product.findMany({
      where: {
        id: {
          not: productId,
        },
      },
      take: 4,
      orderBy: {
        id: "desc",
      },
    }),
    getSiteSettings(),
  ]);
  const contactPhone = resolveContactPhone(siteSettings);

  const siteUrl = getSiteUrl();
  const productSchema = generateProductSchema(product, siteUrl);
  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Ana Sayfa", url: "/" },
      {
        name: product.category || "Koleksiyon",
        url: `/kategori/${encodeURIComponent(product.category || "Hamak")}`,
      },
      { name: product.name, url: `/product/${product.id}` },
    ],
    siteUrl
  );

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 w-full">
        <ProductDetailView product={product} contactPhone={contactPhone} />
        <RelatedProducts products={relatedProducts} />
      </main>

      <Footer />
    </div>
  );
}
