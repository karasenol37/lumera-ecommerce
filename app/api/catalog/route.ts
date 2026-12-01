import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/services/settingsService";
import { getProductImageUrl } from "@/lib/utils/productImage";
import {
  DEFAULT_CATALOG_BUTTON_TEXT,
  resolveContactEmail,
  resolveContactPhone,
} from "@/lib/utils/whatsapp";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [products, settings] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: [{ category: "asc" }, { id: "desc" }],
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          price: true,
          oldPrice: true,
          stock: true,
          image: true,
          description: true,
          material: true,
          dimensions: true,
          freeShipping: true,
          shippingFee: true,
        },
      }),
      getSiteSettings(),
    ]);

    const formattedProducts = products.map((p) => ({
      ...p,
      imageUrl: getProductImageUrl(p.image, p.name, 1),
    }));

    return NextResponse.json({
      success: true,
      products: formattedProducts,
      settings: {
        catalogButtonText:
          settings.catalogButtonText || DEFAULT_CATALOG_BUTTON_TEXT,
        contactPhone: resolveContactPhone(settings),
        contactEmail: resolveContactEmail(settings),
        contactAddress:
          settings.companyFullAddress ||
          settings.contactAddress ||
          "Tosya Organize Sanayi Bölgesi, Kastamonu",
      },
    });
  } catch (error) {
    console.error("Catalog API error:", error);
    return NextResponse.json(
      { error: "Katalog verileri alınırken hata oluştu." },
      { status: 500 }
    );
  }
}

