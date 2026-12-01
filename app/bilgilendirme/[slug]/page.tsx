import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { getArticleBySlug, getArticles } from "@/lib/services/articlesService";
import { formatProductDescription } from "@/lib/utils/formatDescription";
import {
  getSiteUrl,
  generateBreadcrumbSchema,
  SITE_NAME,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Yazı Bulunamadı",
    };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/bilgilendirme/${article.slug}`;

  return {
    title: `${article.title} | Bilgilendirme & Rehber`,
    description: article.summary,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${article.title} | ${SITE_NAME}`,
      description: article.summary,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: "tr_TR",
      type: "article",
    },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await getArticles(true);
  const siteUrl = getSiteUrl();

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Ana Sayfa", url: "/" },
      { name: "Bilgilendirme Yazıları", url: "/bilgilendirme" },
      { name: article.title, url: `/bilgilendirme/${article.slug}` },
    ],
    siteUrl
  );

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 w-full pb-28 md:pb-16">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center justify-between text-xs text-[#57534e]">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/" className="hover:text-[#9e773b] transition">
              Ana Sayfa
            </Link>
            <span>/</span>
            <Link
              href="/bilgilendirme"
              className="hover:text-[#9e773b] transition"
            >
              Bilgilendirme Yazıları
            </Link>
            <span>/</span>
            <span className="text-[#181818] font-semibold truncate max-w-[240px]">
              {article.title}
            </span>
          </div>

          <Link
            href="/bilgilendirme"
            className="hidden sm:inline-flex items-center gap-1.5 font-bold text-[#9e773b] hover:text-[#7c561e] transition"
          >
            ← Tüm Yazılara Dön
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol Sütun: Diğer Bilgilendirme Yazıları Seçenekleri */}
          <aside className="lg:col-span-4 space-y-6 order-2 lg:order-1">
            <div className="rounded-3xl border border-[#e5dfd5] bg-white p-6 shadow-[0_6px_20px_rgba(24,20,15,0.05)]">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#9e773b] mb-4 flex items-center gap-2">
                <span>📖</span>
                <span>Diğer Bilgilendirme Yazıları</span>
              </h2>
              <nav className="space-y-2">
                {allArticles.map((art) => {
                  const isCurrent = art.id === article.id;
                  return (
                    <Link
                      key={art.id}
                      href={`/bilgilendirme/${art.slug}`}
                      className={`block rounded-xl border p-3 text-xs sm:text-sm transition leading-snug ${
                        isCurrent
                          ? "border-[#b89152] bg-[#f6f3ee] text-[#9e773b] font-bold"
                          : "border-[#eee8df] bg-[#f6f3ee]/60 text-[#181818] hover:border-[#b89152] hover:bg-white"
                      }`}
                    >
                      <span className="block text-[10px] font-bold text-[#9e773b] uppercase mb-0.5">
                        {art.category}
                      </span>
                      <span>{art.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="rounded-3xl border border-[#c8a165]/35 bg-[#0e0e0e] p-6 shadow-xl space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#e5c184]">
                LUMERA KOLEKSİYONLARI
              </span>
              <h3 className="text-base font-bold text-white">
                El İşçiliği Masif Ahşap Ürünlerimizi İnceleyin
              </h3>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Bahçe ve terasınız için ürettiğimiz özel tasarım hamak, şezlong, şemsiye ve ateş çukuru modellerimizi keşfedin.
              </p>
              <Link
                href="/"
                className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-full gold-gradient-btn text-black font-extrabold text-xs shadow-md hover:scale-[1.02] transition"
              >
                <span>Koleksiyonları Gör →</span>
              </Link>
            </div>
          </aside>

          {/* Sağ Sütun: Yazı İçeriği */}
          <article className="lg:col-span-8 order-1 lg:order-2 rounded-3xl border border-[#e5dfd5] bg-white p-6 sm:p-10 shadow-[0_8px_24px_rgba(24,20,15,0.06)] space-y-6">
            <div className="space-y-3 border-b border-[#eee8df] pb-6">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-[#f6f3ee] border border-[#d9cbb7] px-3.5 py-1 font-bold text-[#9e773b]">
                  {article.category}
                </span>
                <span className="text-[#78716c]">
                  {new Date(article.createdAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#181818] leading-tight">
                {article.title}
              </h1>

              {article.summary && (
                <p className="text-sm sm:text-base text-[#57534e] font-normal leading-relaxed">
                  {article.summary}
                </p>
              )}
            </div>

            {article.image && (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#e5dfd5] bg-[#f1ece4]">
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div
              className="product-description-content text-sm sm:text-base leading-relaxed text-[#3f3b36] font-normal space-y-4 pt-2"
              dangerouslySetInnerHTML={{
                __html: formatProductDescription(article.content),
              }}
            />
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}

