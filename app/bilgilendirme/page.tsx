import type { Metadata } from "next";
import Link from "next/link";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { getArticles } from "@/lib/services/articlesService";
import { getSiteSettings } from "@/lib/services/settingsService";
import { getWhatsAppLink } from "@/lib/utils/whatsapp";
import {
  getSiteUrl,
  generateBreadcrumbSchema,
  SITE_NAME,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Bilgilendirme Yazıları & Dış Mekan Mobilya Bakım Rehberi",
  description:
    "Masif ahşap bahçe mobilyalarının bakımı, hamak ve şezlong seçimi, ateş çukuru kullanımı ve su bazlı vernik uygulaması hakkında bilgilendirme yazıları.",
  alternates: {
    canonical: `${siteUrl}/bilgilendirme`,
  },
  openGraph: {
    title: `Bilgilendirme Yazıları & Rehber | ${SITE_NAME}`,
    description:
      "Masif ahşap bahçe mobilyalarının bakımı ve dış mekan yaşam rehberi.",
    url: `${siteUrl}/bilgilendirme`,
    siteName: SITE_NAME,
    locale: "tr_TR",
    type: "website",
  },
};

export default async function BilgilendirmePage() {
  const [articles, settings] = await Promise.all([
    getArticles(true),
    getSiteSettings(),
  ]);
  const whatsappUrl = getWhatsAppLink(
    settings,
    "Merhaba, ürün bakımı ve kullanımı hakkında bilgi almak istiyorum."
  );

  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Ana Sayfa", url: "/" },
      { name: "Bilgilendirme Yazıları", url: "/bilgilendirme" },
    ],
    siteUrl
  );

  return (
    <div className="min-h-screen bg-[#090a0f] text-[#f5efe6] flex flex-col justify-between">
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 w-full pb-28 md:pb-16">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/" className="hover:text-[#c8a165] transition">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-white font-semibold">
            Bilgilendirme Yazıları & Rehber
          </span>
        </nav>

        {/* Hero Başlık */}
        <div className="mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#c8a165]/30 bg-[#c8a165]/10 px-4 py-1 text-[11px] font-bold tracking-[0.25em] text-[#e5c184] uppercase">
            📖 LUMERA BİLGİLENDİRME & BAKIM REHBERİ
          </span>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Bilgilendirme Yazıları
          </h1>
          <p className="mt-3 text-xs sm:text-base text-zinc-400 max-w-2xl font-light leading-relaxed">
            Masif ahşap bahçe mobilyalarının bakımı, doğru ürün seçimi, kurulum ve uzun ömürlü dış mekan kullanımı hakkında hazırladığımız bilgilendirici rehber yazılarımız.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol Sütun: Yazı Başlıkları & Hızlı Seçenekler Menüsü */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#121420]/90 p-6 backdrop-blur-xl shadow-xl">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#c8a165] mb-4 flex items-center gap-2">
                <span>📌</span>
                <span>Bilgilendirme Başlıkları</span>
              </h2>
              <nav className="space-y-2">
                {articles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/bilgilendirme/${art.slug}`}
                    className="block rounded-xl border border-white/5 bg-white/5 p-3 text-xs sm:text-sm text-zinc-200 hover:border-[#c8a165]/50 hover:bg-[#c8a165]/10 hover:text-[#e5c184] transition leading-snug"
                  >
                    <span className="block text-[10px] font-bold text-[#c8a165] uppercase mb-0.5">
                      {art.category}
                    </span>
                    <span className="font-semibold">{art.title}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="rounded-3xl border border-[#c8a165]/30 bg-gradient-to-br from-[#121420] to-[#1a1d2d] p-6 shadow-xl space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#e5c184]">
                UZMAN DESTEĞİ
              </span>
              <h3 className="text-base font-bold text-white">
                Merak Ettiğiniz Başka Bir Konu mu Var?
              </h3>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Ahşap bakımı, özel ölçü üretim veya kurulum hakkında ustalarımızdan doğrudan bilgi alabilirsiniz.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#25D366] text-black font-extrabold text-xs shadow-md hover:bg-[#20bd5a] transition"
              >
                <span>💬</span>
                <span>WhatsApp Danışma Hattı</span>
              </a>
            </div>
          </aside>

          {/* Sağ Sütun: Yazı Kartları Listesi */}
          <div className="lg:col-span-8 space-y-6">
            {articles.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#121420]/80 p-12 text-center text-zinc-400 text-sm">
                Henüz yayınlanmış bilgilendirme yazısı bulunmamaktadır.
              </div>
            ) : (
              articles.map((art) => (
                <article
                  key={art.id}
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-[#121420]/85 backdrop-blur-xl shadow-2xl transition-all duration-300 hover:border-[#c8a165]/50"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    {art.image && (
                      <Link
                        href={`/bilgilendirme/${art.slug}`}
                        className="sm:col-span-4 relative aspect-[16/10] sm:aspect-auto overflow-hidden bg-[#151920]"
                      >
                        <img
                          src={art.image}
                          alt={art.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    )}

                    <div
                      className={`${
                        art.image ? "sm:col-span-8" : "sm:col-span-12"
                      } p-6 sm:p-8 flex flex-col justify-between space-y-4`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-3 text-[11px]">
                          <span className="rounded-full bg-[#c8a165]/15 border border-[#c8a165]/30 px-3 py-0.5 font-bold text-[#e5c184]">
                            {art.category}
                          </span>
                          <span className="text-zinc-500">
                            {new Date(art.createdAt).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <Link href={`/bilgilendirme/${art.slug}`}>
                          <h2 className="text-lg sm:text-2xl font-extrabold text-white group-hover:text-[#c8a165] transition leading-snug">
                            {art.title}
                          </h2>
                        </Link>

                        <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed line-clamp-3">
                          {art.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <Link
                          href={`/bilgilendirme/${art.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#c8a165] hover:text-[#e5c184] transition"
                        >
                          <span>Yazının Tamamını Oku</span>
                          <span className="transition-transform group-hover:translate-x-1">
                            →
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

