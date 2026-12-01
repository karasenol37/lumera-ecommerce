import Link from "next/link";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import { getSiteSettings } from "@/lib/services/settingsService";
import { getWhatsAppLink } from "@/lib/utils/whatsapp";

export default async function OdemeBasarisizPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = getWhatsAppLink(
    settings,
    "Merhaba, ödemede sorun yaşadım, yardımcı olur musunuz?"
  );

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-2xl px-4 sm:px-6 py-16 sm:py-24 w-full">
        <div className="rounded-3xl border border-[#e5dfd5] bg-white p-8 sm:p-14 text-center shadow-[0_12px_36px_rgba(24,20,15,0.07)]">
          <div className="mx-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-rose-50 border-2 border-rose-200 text-rose-600 text-4xl sm:text-5xl mb-6">
            ✕
          </div>

          <span className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-rose-600 uppercase">
            ÖDEME TAMAMLANAMADI
          </span>

          <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-[#181818]">
            Ödeme İşlemi Başarısız Oldu
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-[#57534e] font-normal max-w-md mx-auto leading-relaxed">
            Banka onay vermemiş veya 3D Secure işlemi zaman aşımına uğramış olabilir. Kart bilgilerinizi ve limitinizi kontrol ederek tekrar deneyebilirsiniz.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/cart"
              className="w-full sm:w-auto rounded-full gold-gradient-btn px-8 py-3.5 text-xs sm:text-sm font-extrabold text-black shadow-lg"
            >
              Sepete Dön & Tekrar Dene →
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto rounded-full bg-[#25D366] px-6 py-3.5 text-xs sm:text-sm font-bold text-black hover:bg-[#20bd5a] transition flex items-center justify-center gap-2 shadow-md"
            >
              <span>💬</span>
              <span>WhatsApp Destek</span>
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
