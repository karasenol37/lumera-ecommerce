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
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <JsonLd data={contactSchema} />
      <JsonLd data={breadcrumbSchema} />
      <HeaderWrapper />


      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-20 w-full pb-24 md:pb-20">
        <div className="mb-10 sm:mb-16 text-center">
          <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.3em] text-[#9e773b] uppercase">
            BİZE ULAŞIN
          </span>
          <h1 className="mt-2 sm:mt-3 text-3xl sm:text-5xl font-extrabold text-[#181818]">
            İletişim & WhatsApp Sipariş Hattı
          </h1>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-[#57534e] max-w-xl mx-auto font-normal">
            Sorularınız, ürün detayları veya doğrudan WhatsApp üzerinden sipariş vermek için dilediğiniz zaman bizimle iletişime geçebilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
          {/* İletişim Bilgileri Kartları */}
          <div className="space-y-4 sm:space-y-6">
            {/* WhatsApp Card (High Priority) */}
            <div className="rounded-2xl border border-[#25D366]/50 bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(24,20,15,0.06)] transition-all hover:border-[#25D366] hover:shadow-[0_12px_30px_rgba(37,211,102,0.16)]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 text-2xl mb-4">
                💬
              </div>
              <h3 className="text-lg font-bold text-[#181818]">WhatsApp Sipariş & Destek</h3>
              <p className="text-xs text-[#57534e] mt-1">Anında mesajlaşarak siparişinizi oluşturun veya soru sorun.</p>
              <p className="text-base font-bold text-emerald-700 mt-3">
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
            <div className="rounded-2xl border border-[#e5dfd5] bg-white p-6 sm:p-8 shadow-[0_6px_20px_rgba(24,20,15,0.05)] transition-all hover:border-[#b89152]/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f6f3ee] border border-[#d9cbb7] text-[#9e773b] text-2xl mb-4">
                📞
              </div>
              <h3 className="text-lg font-bold text-[#181818]">Telefon İletişim</h3>
              <p className="text-xs text-[#57534e] mt-1">Haftanın her günü 09:00 - 21:00 saatleri arasında aktif.</p>
              <a
                href={getTelLink(phone)}
                className="inline-block text-sm font-bold text-[#9e773b] mt-3 hover:underline"
              >
                ☎ {phone}
              </a>
            </div>

            {/* E-posta & Destek */}
            <div className="rounded-2xl border border-[#e5dfd5] bg-white p-6 sm:p-8 shadow-[0_6px_20px_rgba(24,20,15,0.05)] transition-all hover:border-[#b89152]/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f6f3ee] border border-[#d9cbb7] text-[#9e773b] text-2xl mb-4">
                ✉️
              </div>
              <h3 className="text-lg font-bold text-[#181818]">E-posta & Destek</h3>
              <p className="text-xs text-[#57534e] mt-1">Tüm kurumsal soru ve talepleriniz için.</p>
              <a
                href={`mailto:${email}`}
                className="inline-block text-sm font-bold text-[#9e773b] mt-3 hover:underline"
              >
                ✉ {email}
              </a>
            </div>

            {/* Açık Adres & Fabrika */}
            <div className="rounded-2xl border border-[#e5dfd5] bg-white p-6 sm:p-8 shadow-[0_6px_20px_rgba(24,20,15,0.05)] transition-all hover:border-[#b89152]/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f6f3ee] border border-[#d9cbb7] text-[#9e773b] text-2xl mb-4">
                🏢
              </div>
              <h3 className="text-lg font-bold text-[#181818]">Fabrika, Atölye & Showroom</h3>
              <p className="text-xs text-[#57534e] mt-1">LUMERA Luxury Outdoor & Tasarım</p>
              <div className="text-sm text-[#3f3b36] mt-3.5 space-y-2.5">
                <p className="flex items-start gap-2">
                  <span className="text-[#9e773b] shrink-0 text-base">📍</span>
                  <span>
                    <strong className="text-[#181818] block text-xs uppercase tracking-wider mb-1">Açık Adres:</strong>
                    {fullAddress}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-xs text-[#57534e] pt-2 border-t border-[#eee8df]">
                  <span className="text-[#9e773b]">🏭</span>
                  <span>Üretim & Sevkiyat: <strong className="text-[#181818]">{shortAddress}</strong></span>
                </p>
              </div>
            </div>
          </div>

          {/* İletişim Formu */}
          <div className="lg:col-span-2 rounded-2xl border border-[#e5dfd5] bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(24,20,15,0.06)]">
            <h2 className="text-xl sm:text-2xl font-bold text-[#181818] mb-2">
              Bize Mesaj Gönderin
            </h2>
            <p className="text-xs text-[#57534e] mb-6 sm:mb-8 font-normal">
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
