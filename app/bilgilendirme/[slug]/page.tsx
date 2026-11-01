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
    <div className="min-h-screen bg-[#090a0f] text-[#f5efe6] flex flex-col justify-between">
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 w-full pb-28 md:pb-16">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/" className="hover:text-[#c8a165] transition">
              Ana Sayfa
            </Link>
            <span>/</span>
            <Link
              href="/bilgilendirme"
              className="hover:text-[#c8a165] transition"
            >
              Bilgilendirme Yazıları
            </Link>
            <span>/</span>
            <span className="text-white font-semibold truncate max-w-[240px]">
              {article.title}
            </span>
          </div>

          <Link
            href="/bilgilendirme"
            className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-[#c8a165] hover:text-[#e5c184] transition"
          >
            ← Tüm Yazılara Dön
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol Sütun: Diğer Bilgilendirme Yazıları Seçenekleri */}
          <aside className="lg:col-span-4 space-y-6 order-2 lg:order-1">
            <div className="rounded-3xl border border-white/10 bg-[#121420]/90 p-6 backdrop-blur-xl shadow-xl">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#c8a165] mb-4 flex items-center gap-2">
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
                          ? "border-[#c8a165] bg-[#c8a165]/15 text-[#e5c184] font-bold"
                          : "border-white/5 bg-white/5 text-zinc-200 hover:border-[#c8a165]/50 hover:bg-[#c8a165]/10"
                      }`}
                    >
                      <span className="block text-[10px] font-bold text-[#c8a165] uppercase mb-0.5">
                        {art.category}
                      </span>
                      <span>{art.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="rounded-3xl border border-[#c8a165]/30 bg-gradient-to-br from-[#121420] to-[#1a1d2d] p-6 shadow-xl space-y-3">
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
          <article className="lg:col-span-8 order-1 lg:order-2 rounded-3xl border border-white/10 bg-[#121420]/90 p-6 sm:p-10 backdrop-blur-xl shadow-2xl space-y-6">
            <div className="space-y-3 border-b border-white/10 pb-6">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-[#c8a165]/15 border border-[#c8a165]/30 px-3.5 py-1 font-bold text-[#e5c184]">
                  {article.category}
                </span>
                <span className="text-zinc-400">
                  {new Date(article.createdAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                {article.title}
              </h1>

              {article.summary && (
                <p className="text-sm sm:text-base text-zinc-300 font-light leading-relaxed">
                  {article.summary}
                </p>
              )}
            </div>

            {article.image && (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#151920]">
                <img
                  src={article.image}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div
              className="product-description-content text-sm sm:text-base leading-relaxed text-zinc-200 font-light space-y-4 pt-2"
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

