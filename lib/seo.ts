/**
 * SEO Utility and Schema.org Structured Data Generators for LUMERA
 */

import { getProductImageUrl } from "@/lib/utils/productImage";
import { getWhatsAppLink, resolveContactPhone } from "@/lib/utils/whatsapp";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://lumeratasarim.com";

  // Ensure canonical production domain is always https://lumeratasarim.com
  // Never emit .vercel.app preview URLs or redirecting www. URLs in sitemaps/canonicals
  if (
    process.env.NODE_ENV === "production" ||
    raw.includes("vercel.app") ||
    raw.includes("lumeratasarim.com")
  ) {
    return "https://lumeratasarim.com";
  }

  return raw.replace(/\/$/, "");
}

export const SITE_NAME = "LUMERA";
export const SITE_TAGLINE = "Premium Ahşap Bahçe Mobilyaları & Lüks Outdoor";
export const SITE_DEFAULT_DESCRIPTION =
  "Doğal masif ahşap ve üst düzey zanaatkarlığın buluştuğu el yapımı hamak, şezlong, bahçe şemsiyesi ve ateş çukuru koleksiyonları. Türkiye geneli ücretsiz kargo ve güvenli alışveriş.";

export const DEFAULT_KEYWORDS = [
  "ahşap hamak",
  "lüks şezlong",
  "bahçe şemsiyesi",
  "ateş çukuru",
  "masif bahçe mobilyası",
  "teak şezlong",
  "lüks bahçe dekorasyonu",
  "dış mekan mobilyaları",
  "tasarım hamak",
  "ahşap sallanan yatak",
  "otel şezlongu",
  "villa bahçe mobilyası",
  "lumera outdoor",
  "lumera",
];

export function generateOrganizationSchema(
  siteUrl: string,
  settings?: Record<string, string>
) {
  const phone = resolveContactPhone(settings);
  const whatsappUrl = getWhatsAppLink(settings);

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: SITE_NAME,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/logo.png`,
      caption: SITE_NAME,
    },
    description: SITE_DEFAULT_DESCRIPTION,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: phone,
        contactType: "customer service",
        areaServed: "TR",
        availableLanguage: ["Turkish"],
      },
    ],
    sameAs: [
      "https://www.instagram.com/lumeraoutdoor",
      whatsappUrl,
    ],
  };
}

export function generateWebSiteSchema(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: SITE_NAME,
    description: SITE_TAGLINE,
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    inLanguage: "tr-TR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[],
  siteUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

export interface ProductSchemaInput {
  id: number;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  stock: number;
  image: string;
  images?: { url: string }[];
  category?: string;
  material?: string;
  dimensions?: string;
}

export function generateProductSchema(
  product: ProductSchemaInput,
  siteUrl: string
) {
  const cleanName = product.name.replace(/\s+/g, " ").trim();
  const imageSet = new Set<string>();

  const mainImgPath = getProductImageUrl(product.image, product.name, 1);
  if (mainImgPath && mainImgPath !== "/images/no-image.jpg") {
    imageSet.add(
      mainImgPath.startsWith("http") ? mainImgPath : `${siteUrl}${mainImgPath}`
    );
  }

  for (let idx = 0; idx < (product.images || []).length; idx++) {
    const img = product.images![idx];
    if (!img?.url) continue;
    const galPath = getProductImageUrl(img.url, product.name, idx + 2);
    if (galPath && galPath !== "/images/no-image.jpg") {
      imageSet.add(
        galPath.startsWith("http") ? galPath : `${siteUrl}${galPath}`
      );
    }
  }

  const images = Array.from(imageSet);
  const productUrl = `${siteUrl}/product/${product.id}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: cleanName,
    image: images.length > 0 ? images : undefined,
    description:
      product.description
        ?.replace(/<[^>]*>?/gm, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 500) || cleanName,
    sku: `LUMERA-${product.id}`,
    mpn: `LUM-${product.id}`,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    category: product.category,
    material: product.material,
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "TRY",
      price: product.price,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: SITE_NAME,
      },
    },
  };
}

export function generateCollectionSchema(
  categoryName: string,
  products: { id: number; name: string; image: string; price: number }[],
  siteUrl: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${categoryName} Modelleri & Fiyatları | LUMERA`,
    description: `Özel tasarım ${categoryName} koleksiyonu. Doğal masif ahşap malzeme ve lüks konfor.`,
    url: `${siteUrl}/kategori/${encodeURIComponent(categoryName)}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((prod, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/product/${prod.id}`,
        name: prod.name,
      })),
    },
  };
}

export function generateAboutPageSchema(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Hakkımızda | ${SITE_NAME}`,
    description:
      "Doğal masif ahşap, üst düzey zanaat ve modern estetiğin buluştuğu LUMERA Outdoor hikayesi.",
    url: `${siteUrl}/hakkimizda`,
    mainEntity: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function generateContactPageSchema(
  siteUrl: string,
  settings?: Record<string, string>
) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `İletişim & WhatsApp Sipariş Hattı | ${SITE_NAME}`,
    description:
      "LUMERA iletişim bilgileri ve doğrudan WhatsApp sipariş kanalı.",
    url: `${siteUrl}/iletisim`,
    mainEntity: generateOrganizationSchema(siteUrl, settings),
  };
}
