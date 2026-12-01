import type { Metadata } from "next";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import { getSiteSettings } from "@/lib/services/settingsService";
import {
  getTelLink,
  getWhatsAppLink,
  resolveContactEmail,
  resolveContactPhone,
} from "@/lib/utils/whatsapp";
import ContactForm from "./ContactForm";
import JsonLd from "@/components/JsonLd";
import {
  getSiteUrl,
  generateContactPageSchema,
  generateBreadcrumbSchema,
  SITE_NAME,
} from "@/lib/seo";

const siteUrl = getSiteUrl();

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "İletişim & WhatsApp Sipariş Hattı",
  description:
    "LUMERA müşteri hizmetleri, adres, telefon ve doğrudan WhatsApp sipariş hattı. Masif ahşap bahçe mobilyaları hakkında bilgi alın.",
  alternates: {
    canonical: `${siteUrl}/iletisim`,
  },
  openGraph: {
    title: `İletişim | ${SITE_NAME}`,
    description:
      "LUMERA müşteri hizmetleri, telefon ve doğrudan WhatsApp sipariş hattı.",
    url: `${siteUrl}/iletisim`,
    siteName: SITE_NAME,
    locale: "tr_TR",
    type: "website",
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const phone = resolveContactPhone(settings);
  const email = resolveContactEmail(settings);
  const whatsappUrl = getWhatsAppLink(
    settings,
    "Merhaba, ürünler ve sipariş hakkında bilgi almak istiyorum."
  );
  const shortAddress = settings.contactAddress || "Kastamonu / Tosya";
  const fullAddress =
    settings.companyFullAddress ||
    settings.contactAddress ||
    "Organize Sanayi Bölgesi, Marangozlar & Metal Sanayi Sitesi No: 14, Tosya / Kastamonu";

  const contactSchema = generateContactPageSchema(siteUrl, settings);
  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Ana Sayfa", url: "/" },
      { name: "İletişim", url: "/iletisim" },
    ],
    siteUrl
  );

  return (
    <div className="min-h-screen bg-[#090a0f] text-[#f5efe6] flex flex-col justify-between">
      <JsonLd data={contactSchema} />
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />


      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-20 w-full pb-24 md:pb-20">
        <div className="mb-10 sm:mb-16 text-center">
          <span className="text-[10px] sm:text-xs font-semibold tracking-[0.25em] sm:tracking-[0.3em] text-[#c8a165] uppercase">
            BİZE ULAŞIN
          </span>
          <h1 className="mt-2 sm:mt-3 text-3xl sm:text-5xl font-extrabold text-white">
            İletişim & WhatsApp Sipariş Hattı
          </h1>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto font-light">
            Sorularınız, ürün detayları veya doğrudan WhatsApp üzerinden sipariş vermek için dilediğiniz zaman bizimle iletişime geçebilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
          {/* İletişim Bilgileri Kartları */}
          <div className="space-y-4 sm:space-y-6">
            {/* WhatsApp Card (High Priority) */}
            <div className="rounded-2xl border border-[#25D366]/40 bg-[#121420]/90 p-6 sm:p-8 backdrop-blur-md shadow-xl transition-all hover:border-[#25D366] hover:shadow-[0_10px_30px_rgba(37,211,102,0.2)]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#25D366]/20 text-[#25D366] text-2xl mb-4">
                💬
              </div>
              <h3 className="text-lg font-bold text-white">WhatsApp Sipariş & Destek</h3>
              <p className="text-xs text-zinc-400 mt-1">Anında mesajlaşarak siparişinizi oluşturun veya soru sorun.</p>
              <p className="text-base font-bold text-[#25D366] mt-3">
                {phone}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#25D366] text-black font-extrabold text-xs shadow-md hover:bg-[#20bd5a] transition"
              >
                <span>WhatsApp ile Hemen Yazın →</span>
              </a>
            </div>

            {/* Telefon & Müşteri Hizmetleri */}
            <div className="rounded-2xl border border-white/10 bg-[#121420]/80 p-6 sm:p-8 backdrop-blur-md shadow-xl transition-all hover:border-[#c8a165]/50">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c8a165]/20 text-[#e5c184] text-2xl mb-4">
                📞
              </div>
              <h3 className="text-lg font-bold text-white">Telefon İletişim</h3>
              <p className="text-xs text-zinc-400 mt-1">Haftanın her günü 09:00 - 21:00 saatleri arasında aktif.</p>
              <a
                href={getTelLink(phone)}
                className="inline-block text-sm font-semibold text-[#e5c184] mt-3 hover:underline"
              >
                ☎ {phone}
              </a>
            </div>

            {/* E-posta & Destek */}
            <div className="rounded-2xl border border-white/10 bg-[#121420]/80 p-6 sm:p-8 backdrop-blur-md shadow-xl transition-all hover:border-[#c8a165]/50">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c8a165]/20 text-[#e5c184] text-2xl mb-4">
                ✉️
              </div>
              <h3 className="text-lg font-bold text-white">E-posta & Destek</h3>
              <p className="text-xs text-zinc-400 mt-1">Tüm kurumsal soru ve talepleriniz için.</p>
              <a
                href={`mailto:${email}`}
                className="inline-block text-sm font-semibold text-[#e5c184] mt-3 hover:underline"
              >
                ✉ {email}
              </a>
            </div>

            {/* Açık Adres & Fabrika */}
            <div className="rounded-2xl border border-white/10 bg-[#121420]/80 p-6 sm:p-8 backdrop-blur-md shadow-xl transition-all hover:border-[#c8a165]/50">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c8a165]/20 text-[#e5c184] text-2xl mb-4">
                🏢
              </div>
              <h3 className="text-lg font-bold text-white">Fabrika, Atölye & Showroom</h3>
              <p className="text-xs text-zinc-400 mt-1">LUMERA Luxury Outdoor & Tasarım</p>
              <div className="text-sm text-zinc-300 mt-3.5 space-y-2.5">
                <p className="flex items-start gap-2">
                  <span className="text-[#c8a165] shrink-0 text-base">📍</span>
                  <span>
                    <strong className="text-white block text-xs uppercase tracking-wider mb-1">Açık Adres:</strong>
                    {fullAddress}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-xs text-zinc-400 pt-2 border-t border-white/5">
                  <span className="text-[#c8a165]">🏭</span>
                  <span>Üretim & Sevkiyat: <strong className="text-zinc-200">{shortAddress}</strong></span>
                </p>
              </div>
            </div>
          </div>

          {/* İletişim Formu */}
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#121420]/80 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Bize Mesaj Gönderin
            </h2>
            <p className="text-xs text-zinc-400 mb-6 sm:mb-8 font-light">
              Formu doldurarak soru ve taleplerinizi iletebilirsiniz. Ekibimiz kısa süre içerisinde size dönüş yapacaktır.
            </p>

            <ContactForm />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
