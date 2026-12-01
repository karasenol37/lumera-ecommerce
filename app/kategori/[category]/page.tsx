import type { Metadata } from "next";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";
import JsonLd from "@/components/JsonLd";
import {
  getSiteUrl,
  generateCollectionSchema,
  generateBreadcrumbSchema,
  SITE_NAME,
} from "@/lib/seo";

type CategoryProduct = {
  id: number;
  name: string;
  slug: string;
  price: number;
  oldPrice: number;
  stock: number;
  image: string;
  freeShipping?: boolean;
  shippingFee?: number;
};

type Props = {
  params: Promise<{
    category: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/kategori/${encodeURIComponent(decodedCategory)}`;

  const title = `${decodedCategory} Modelleri & Fiyatları`;
  const description = `En şık ve lüks masif ahşap ${decodedCategory} çeşitleri. Özel tasarım, dayanıklı dış mekan zanaatı ve Türkiye geneli ücretsiz kargo avantajıyla keşfedin.`;

  return {
    title,
    description,
    keywords: [
      decodedCategory,
      `${decodedCategory} modelleri`,
      `${decodedCategory} fiyatları`,
      "masif ahşap bahçe mobilyası",
      "lüks outdoor",
      "el yapımı",
      "lumera",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "tr_TR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const decodedCategory = decodeURIComponent(category);

  let categoryFilter: string[] = [decodedCategory];
  if (decodedCategory === "Şemsiye Modelleri" || decodedCategory === "Şemsiye") {
    categoryFilter = ["Şemsiye Modelleri", "Şemsiye", "Güneş Şemsiyeleri"];
  } else if (decodedCategory === "Lüks Şezlong" || decodedCategory === "Şezlong") {
    categoryFilter = ["Lüks Şezlong", "Şezlong"];
  } else if (decodedCategory === "Ateş Çukurları" || decodedCategory === "Ateş Çukuru") {
    categoryFilter = ["Ateş Çukurları", "Ateş Çukuru"];
  } else if (decodedCategory === "Hamak") {
    categoryFilter = ["Hamak", "Hamak Serisi"];
  } else if (
    decodedCategory === "Tamamlayıcı Ürünler" ||
    decodedCategory === "Tamamlayıcı Ürün" ||
    decodedCategory === "Aksesuar"
  ) {
    categoryFilter = [
      "Tamamlayıcı Ürünler",
      "Tamamlayıcı Ürün",
      "Aksesuar",
      "Yedek Parça",
      "Minder",
    ];
  }

  const products = await prisma.product.findMany({
    where: {
      category: { in: categoryFilter },
      isActive: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const siteUrl = getSiteUrl();
  const collectionSchema = generateCollectionSchema(
    decodedCategory,
    products,
    siteUrl
  );
  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Ana Sayfa", url: "/" },
      {
        name: decodedCategory,
        url: `/kategori/${encodeURIComponent(decodedCategory)}`,
      },
    ],
    siteUrl
  );

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl w-full px-3.5 sm:px-6 py-10 sm:py-16 pb-28 md:pb-16">
        <p className="text-[10px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.3em] text-[#9e773b] uppercase">
          LUMERA COLLECTION
        </p>

        <h1 className="mt-2 sm:mt-4 text-3xl sm:text-5xl font-extrabold text-[#181818]">
          {decodedCategory}
        </h1>

        <div
          className={`mt-8 sm:mt-12 grid gap-4 sm:gap-6 ${
            products.length <= 2
              ? "grid-cols-1 sm:grid-cols-2 max-w-4xl"
              : products.length === 3
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl"
              : "grid-cols-2 sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {products.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-[#e5dfd5] bg-white p-8 sm:p-12 text-center text-[#57534e] shadow-sm text-xs sm:text-sm">
              Bu kategoride ürün bulunamadı.
            </div>
          ) : (
            products.map((product: CategoryProduct) => (
              <ProductCard
                key={product.id}
                id={product.id}
                slug={product.slug}
                name={product.name}
                price={product.price}
                oldPrice={product.oldPrice}
                stock={product.stock}
                image={product.image}
                freeShipping={product.freeShipping}
                shippingFee={product.shippingFee}
              />
            ))
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
