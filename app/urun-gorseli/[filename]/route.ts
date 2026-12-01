import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import {
  createProductImageSlug,
  decodeImageSource,
  getImageExtension,
} from "@/lib/utils/productImage";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  avif: "image/avif",
};

function isAllowedRemoteUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host.endsWith(".public.blob.vercel-storage.com") ||
      host.endsWith(".vercel-storage.com") ||
      host === "lumeratasarim.com" ||
      host === "www.lumeratasarim.com" ||
      host === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}

type ProductImageLookup = {
  id: number;
  name: string;
  slug: string | null;
  image: string;
  isActive: boolean;
  images: { url: string }[];
};

function pickProductImage(
  product: Pick<ProductImageLookup, "image" | "images">,
  galleryIndex: number
): string {
  if (galleryIndex <= 1) {
    return product.image;
  }
  const galleryImg = product.images[galleryIndex - 2];
  return galleryImg?.url || product.image;
}

function findMatchingProduct(
  products: ProductImageLookup[],
  targetSlug: string
): ProductImageLookup | undefined {
  const exactSlugMatch =
    products.find((p) => p.isActive && p.slug === targetSlug) ||
    products.find((p) => p.slug === targetSlug);
  if (exactSlugMatch) return exactSlugMatch;

  const activeNameMatch = products.find(
    (p) =>
      p.isActive &&
      (createProductImageSlug(p.name) === targetSlug ||
        (p.slug && createProductImageSlug(p.slug) === targetSlug))
  );
  if (activeNameMatch) return activeNameMatch;

  return products.find(
    (p) =>
      createProductImageSlug(p.name) === targetSlug ||
      (p.slug && createProductImageSlug(p.slug) === targetSlug)
  );
}

async function resolveSourceFromDatabase(filename: string): Promise<string | null> {
  try {
    const withoutExt = filename.replace(/\.[^/.]+$/, "").toLowerCase();

    // 1. Fast path: try direct unique slug match for the full filename first
    // (protects product names that naturally end with a number, e.g. "model-2")
    const exactDirectProduct = await prisma.product.findUnique({
      where: { slug: withoutExt },
      include: { images: { orderBy: { id: "asc" } } },
    });

    if (exactDirectProduct) {
      return exactDirectProduct.image;
    }

    // 2. Fast path: if filename ends with -N (gallery index), try direct slug match for baseSlug
    const galleryMatch = withoutExt.match(/^(.*)-(\d+)$/);
    if (galleryMatch) {
      const baseSlug = galleryMatch[1];
      const galleryIndex = parseInt(galleryMatch[2], 10);

      const galleryDirectProduct = await prisma.product.findUnique({
        where: { slug: baseSlug },
        include: { images: { orderBy: { id: "asc" } } },
      });

      if (galleryDirectProduct) {
        return pickProductImage(galleryDirectProduct, galleryIndex);
      }
    }

    // 3. Fallback: match against slugified product names & slugs (preferring active products)
    const allProducts = await prisma.product.findMany({
      orderBy: [{ isActive: "desc" }, { id: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
        isActive: true,
        images: { select: { url: true }, orderBy: { id: "asc" } },
      },
    });

    // Try exact full filename first (for products whose names end in numbers)
    const exactMatched = findMatchingProduct(allProducts, withoutExt);
    if (exactMatched) {
      return exactMatched.image;
    }

    // Then try splitting trailing -N as gallery index
    if (galleryMatch) {
      const baseSlug = galleryMatch[1];
      const galleryIndex = parseInt(galleryMatch[2], 10);
      const galleryMatched = findMatchingProduct(allProducts, baseSlug);
      if (galleryMatched) {
        return pickProductImage(galleryMatched, galleryIndex);
      }
    }
  } catch {
    // Ignore DB errors and fall back to static file lookup
  }

  return null;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeFilename = path.basename(filename || "urun-gorseli.jpg");
    const ext = getImageExtension(safeFilename);
    const defaultMime = MIME_BY_EXT[ext] || "image/jpeg";

    const { searchParams } = new URL(request.url);
    const kParam = searchParams.get("k");
    const srcParam = searchParams.get("src");

    let targetSource: string | null = null;

    if (kParam) {
      targetSource = decodeImageSource(kParam);
    } else if (srcParam) {
      targetSource = srcParam;
    }

    if (!targetSource) {
      targetSource = await resolveSourceFromDatabase(safeFilename);
    }

    // Also check if a local file with this exact name exists in public/uploads or public/images/products
    if (!targetSource) {
      targetSource = `/images/products/${safeFilename}`;
    }

    const cacheControl = kParam
      ? "public, max-age=31536000, immutable"
      : "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";

    // Serve remote URL (e.g. Vercel Blob)
    if (
      targetSource.startsWith("http://") ||
      targetSource.startsWith("https://")
    ) {
      if (!isAllowedRemoteUrl(targetSource)) {
        return new NextResponse("Forbidden image source", { status: 403 });
      }

      const upstream = await fetch(targetSource, {
        next: { revalidate: 86400 },
      });

      if (!upstream.ok) {
        return new NextResponse("Image not found", { status: upstream.status });
      }

      const contentType =
        upstream.headers.get("content-type") || defaultMime;
      const arrayBuffer = await upstream.arrayBuffer();

      return new NextResponse(arrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(arrayBuffer.byteLength),
          "Content-Disposition": `inline; filename="${safeFilename}"`,
          "Cache-Control": cacheControl,
        },
      });
    }

    // Serve local file from /public
    const relativePath = targetSource.replace(/^\/+/, "");
    const resolvedPublicPath = path.resolve(process.cwd(), "public", relativePath);
    const publicRoot = path.resolve(process.cwd(), "public");

    if (!resolvedPublicPath.startsWith(publicRoot)) {
      return new NextResponse("Invalid path", { status: 400 });
    }

    try {
      const fileBuffer = await readFile(resolvedPublicPath);
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          "Content-Type": defaultMime,
          "Content-Length": String(fileBuffer.byteLength),
          "Content-Disposition": `inline; filename="${safeFilename}"`,
          "Cache-Control": cacheControl,
        },
      });
    } catch {
      // Fallback to /uploads/${safeFilename} if /images/products/${safeFilename} didn't exist
      const fallbackPath = path.resolve(
        process.cwd(),
        "public",
        "uploads",
        safeFilename
      );
      try {
        const fallbackBuffer = await readFile(fallbackPath);
        return new NextResponse(fallbackBuffer, {
          status: 200,
          headers: {
            "Content-Type": defaultMime,
            "Content-Length": String(fallbackBuffer.byteLength),
            "Content-Disposition": `inline; filename="${safeFilename}"`,
            "Cache-Control": cacheControl,
          },
        });
      } catch {
        return new NextResponse("Image not found", { status: 404 });
      }
    }
  } catch (error) {
    console.error("Error serving product image:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

