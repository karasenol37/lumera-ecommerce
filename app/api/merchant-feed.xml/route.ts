import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, SITE_NAME } from "@/lib/seo";
import { getProductImageUrl } from "@/lib/utils/productImage";

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stripHtml(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>?/gm, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveGoogleProductCategory(category: string | null | undefined): string {
  const normalized = (category || "").toLocaleLowerCase("tr-TR");
  if (normalized.includes("hamak")) {
    return "Furniture > Outdoor Furniture > Hammocks";
  }
  if (normalized.includes("şezlong") || normalized.includes("sezlong")) {
    return "Furniture > Outdoor Furniture > Outdoor Seating > Sun Loungers";
  }
  if (normalized.includes("şemsiye") || normalized.includes("semsiye")) {
    return "Home & Garden > Lawn & Garden > Outdoor Living > Patio Umbrellas & Sunshades";
  }
  if (normalized.includes("ateş") || normalized.includes("ates")) {
    return "Home & Garden > Lawn & Garden > Outdoor Living > Fire Pits";
  }
  return "Furniture > Outdoor Furniture";
}

function toAbsoluteUrl(pathOrUrl: string | null | undefined, siteUrl: string): string | null {
  if (!pathOrUrl) return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed || trimmed === "/images/no-image.jpg") return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${siteUrl}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

export async function GET() {
  try {
    const siteUrl = getSiteUrl();

    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { id: "desc" },
      select: {
        id: true,
        name: true,
        category: true,
        price: true,
        oldPrice: true,
        stock: true,
        image: true,
        description: true,
        material: true,
        freeShipping: true,
        shippingFee: true,
        images: {
          select: { url: true },
          orderBy: { id: "asc" },
        },
      },
    });

    const itemsXml: string[] = [];

    for (const product of products) {
      const price = Number(product.price || 0);
      if (price <= 0) continue;

      const mainImage = toAbsoluteUrl(
        getProductImageUrl(product.image, product.name, 1),
        siteUrl
      );
      if (!mainImage) continue;

      const cleanTitle = product.name.replace(/\s+/g, " ").trim().slice(0, 150);
      const rawDesc = stripHtml(product.description);
      const cleanDescription = (
        rawDesc ||
        `${cleanTitle} - ${product.material || "Masif ahşap ve el işçiliği"} ile üretilen ${SITE_NAME} ${product.category || "dış mekan mobilyası"} koleksiyonu.`
      ).slice(0, 5000);

      const productUrl = `${siteUrl}/product/${product.id}`;

      const additionalImagesSet = new Set<string>();
      for (let idx = 0; idx < product.images.length; idx++) {
        const galUrl = toAbsoluteUrl(
          getProductImageUrl(product.images[idx]?.url, product.name, idx + 2),
          siteUrl
        );
        if (galUrl && galUrl !== mainImage) {
          additionalImagesSet.add(galUrl);
        }
        if (additionalImagesSet.size >= 10) break;
      }

      const oldPrice = Number(product.oldPrice || 0);
      const hasDiscount = oldPrice > price;
      const availability = product.stock > 0 ? "in_stock" : "out_of_stock";
      const shippingFee = product.freeShipping ? 0 : Number(product.shippingFee || 0);
      const shippingService = product.freeShipping ? "Ücretsiz Kargo" : "Standart Kargo";
      const googleCategory = resolveGoogleProductCategory(product.category);
      const materialClean = (product.material || "").replace(/\s+/g, " ").trim().slice(0, 200);

      const additionalImageLines = Array.from(additionalImagesSet)
        .map(
          (url) =>
            `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`
        )
        .join("\n");

      const priceLines = hasDiscount
        ? `      <g:price>${oldPrice.toFixed(2)} TRY</g:price>\n      <g:sale_price>${price.toFixed(2)} TRY</g:sale_price>`
        : `      <g:price>${price.toFixed(2)} TRY</g:price>`;

      const materialLine = materialClean
        ? `\n      <g:material>${escapeXml(materialClean)}</g:material>`
        : "";

      itemsXml.push(`    <item>
      <g:id>LUMERA-${product.id}</g:id>
      <g:title>${escapeXml(cleanTitle)}</g:title>
      <g:description>${escapeXml(cleanDescription)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(mainImage)}</g:image_link>${additionalImageLines ? `\n${additionalImageLines}` : ""}
      <g:availability>${availability}</g:availability>
${priceLines}
      <g:brand>${escapeXml(SITE_NAME)}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>${escapeXml(googleCategory)}</g:google_product_category>
      <g:product_type>${escapeXml(product.category || "Bahçe Mobilyası")}</g:product_type>${materialLine}
      <g:shipping>
        <g:country>TR</g:country>
        <g:service>${escapeXml(shippingService)}</g:service>
        <g:price>${shippingFee.toFixed(2)} TRY</g:price>
      </g:shipping>
    </item>`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(`${SITE_NAME} Luxury Outdoor Ürün Kataloğu`)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml("Doğal masif ahşap ve metal dış mekan bahçe mobilyaları - Hamak, Şezlong, Şemsiye ve Ateş Çukuru koleksiyonu.")}</description>
${itemsXml.join("\n")}
  </channel>
</rss>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error("Merchant feed generation error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
