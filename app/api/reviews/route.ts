import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getFallbackReviewsForProduct,
  syncDefaultReviewsToDatabase,
} from "@/lib/data/defaultReviews";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productIdStr = searchParams.get("productId");

    if (!productIdStr) {
      return NextResponse.json(
        { error: "productId parametresi gereklidir" },
        { status: 400 }
      );
    }

    const productId = Number(productIdStr);
    await syncDefaultReviewsToDatabase(productId);

    let reviews = await prisma.review.findMany({
      where: {
        productId,
        isApproved: true,
      },
      orderBy: { createdAt: "desc" },
    });

    if (reviews.length === 0) {
      reviews = getFallbackReviewsForProduct(productId);
    }

    const count = reviews.length;
    const averageRating =
      count > 0
        ? Number(
            (
              reviews.reduce((acc, r) => acc + r.rating, 0) / count
            ).toFixed(1)
          )
        : 5.0;

    return NextResponse.json({
      reviews,
      count,
      averageRating,
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    const { searchParams } = new URL(req.url);
    const productId = Number(searchParams.get("productId") || 0);
    const fallback = getFallbackReviewsForProduct(productId);
    return NextResponse.json({
      reviews: fallback,
      count: fallback.length,
      averageRating: 5.0,
    });
  }
}

export async function POST() {
  return NextResponse.json(
    {
      error: "Yorum ekleme özelliği kapalıdır.",
    },
    { status: 403 }
  );
}
