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
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 w-full pb-28 md:pb-16">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-xs text-[#57534e]">
          <Link href="/" className="hover:text-[#9e773b] transition">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-[#181818] font-semibold">
            Bilgilendirme Yazıları & Rehber
          </span>
        </nav>

        {/* Hero Başlık */}
        <div className="mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d9cbb7] bg-white px-4 py-1 text-[11px] font-bold tracking-[0.25em] text-[#9e773b] uppercase shadow-sm">
            📖 LUMERA BİLGİLENDİRME & BAKIM REHBERİ
          </span>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold text-[#181818] tracking-tight">
            Bilgilendirme Yazıları
          </h1>
          <p className="mt-3 text-xs sm:text-base text-[#57534e] max-w-2xl font-normal leading-relaxed">
            Masif ahşap bahçe mobilyalarının bakımı, doğru ürün seçimi, kurulum ve uzun ömürlü dış mekan kullanımı hakkında hazırladığımız bilgilendirici rehber yazılarımız.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol Sütun: Yazı Başlıkları & Hızlı Seçenekler Menüsü */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl border border-[#e5dfd5] bg-white p-6 shadow-[0_6px_20px_rgba(24,20,15,0.05)]">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#9e773b] mb-4 flex items-center gap-2">
                <span>📌</span>
                <span>Bilgilendirme Başlıkları</span>
              </h2>
              <nav className="space-y-2">
                {articles.map((art) => (
                  <Link
                    key={art.id}
                    href={`/bilgilendirme/${art.slug}`}
                    className="block rounded-xl border border-[#eee8df] bg-[#f6f3ee] p-3 text-xs sm:text-sm text-[#181818] hover:border-[#b89152] hover:bg-white hover:text-[#9e773b] transition leading-snug"
                  >
                    <span className="block text-[10px] font-bold text-[#9e773b] uppercase mb-0.5">
                      {art.category}
                    </span>
                    <span className="font-semibold">{art.title}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="rounded-3xl border border-[#c8a165]/35 bg-[#0e0e0e] p-6 shadow-xl space-y-3">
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
              <div className="rounded-3xl border border-[#e5dfd5] bg-white p-12 text-center text-[#57534e] shadow-sm text-sm">
                Henüz yayınlanmış bilgilendirme yazısı bulunmamaktadır.
              </div>
            ) : (
              articles.map((art) => (
                <article
                  key={art.id}
                  className="group overflow-hidden rounded-3xl border border-[#e5dfd5] bg-white shadow-[0_8px_24px_rgba(24,20,15,0.05)] transition-all duration-300 hover:border-[#b89152]/60"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    {art.image && (
                      <Link
                        href={`/bilgilendirme/${art.slug}`}
                        className="sm:col-span-4 relative aspect-[16/10] sm:aspect-auto overflow-hidden bg-[#f1ece4]"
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
                          <span className="rounded-full bg-[#f6f3ee] border border-[#d9cbb7] px-3 py-0.5 font-bold text-[#9e773b]">
                            {art.category}
                          </span>
                          <span className="text-[#78716c]">
                            {new Date(art.createdAt).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <Link href={`/bilgilendirme/${art.slug}`}>
                          <h2 className="text-lg sm:text-2xl font-extrabold text-[#181818] group-hover:text-[#9e773b] transition leading-snug">
                            {art.title}
                          </h2>
                        </Link>

                        <p className="text-xs sm:text-sm text-[#57534e] font-normal leading-relaxed line-clamp-3">
                          {art.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#eee8df] flex items-center justify-between">
                        <Link
                          href={`/bilgilendirme/${art.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9e773b] hover:text-[#7c561e] transition"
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

