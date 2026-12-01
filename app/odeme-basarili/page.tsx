import Link from "next/link";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/services/settingsService";
import { getWhatsAppLink } from "@/lib/utils/whatsapp";

type PageProps = {
  searchParams: Promise<{
    order?: string;
  }>;
};

export default async function OdemeBasariliPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const orderNumber = params.order;
  const settings = await getSiteSettings();
  const whatsappUrl = getWhatsAppLink(
    settings,
    "Merhaba, siparişim hakkında bilgi almak istiyorum."
  );

  let order = null;
  if (orderNumber) {
    order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-3xl px-4 sm:px-6 py-16 sm:py-24 w-full">
        <div className="rounded-3xl border border-[#e5dfd5] bg-white p-8 sm:p-14 text-center shadow-[0_12px_36px_rgba(24,20,15,0.07)]">
          {/* Animated Success Badge */}
          <div className="mx-auto flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-emerald-50 border-2 border-emerald-300 text-emerald-600 text-4xl sm:text-5xl mb-6">
            ✓
          </div>

          <span className="text-[10px] sm:text-xs font-bold tracking-[0.3em] text-[#9e773b] uppercase">
            ÖDEME ONAYLANDI
          </span>

          <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-[#181818]">
            Siparişiniz Başarıyla Alındı!
          </h1>

          <p className="mt-3 text-xs sm:text-sm text-[#57534e] font-normal max-w-md mx-auto leading-relaxed">
            LUMERA'yı tercih ettiğiniz için teşekkür ederiz. Siparişiniz özenle hazırlanmak üzere atölyemize iletildi.
          </p>

          {order && (
            <div className="mt-8 rounded-2xl border border-[#e5dfd5] bg-[#f6f3ee] p-6 text-left space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between border-b border-[#e5dfd5] pb-3">
                <span className="text-[#57534e]">Sipariş Numarası</span>
                <span className="font-bold text-[#9e773b] text-sm sm:text-base">
                  {order.orderNumber}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[#e5dfd5] pb-3">
                <span className="text-[#57534e]">Ödeme Durumu</span>
                <span className="font-semibold text-emerald-700">
                  ✓ {order.paymentStatus} ({order.paymentMethod})
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-[#e5dfd5] pb-3">
                <span className="text-[#57534e]">Teslimat Alıcısı</span>
                <span className="font-medium text-[#181818]">{order.fullName}</span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[#57534e]">Toplam Tutar</span>
                <span className="text-lg sm:text-xl font-extrabold gold-gradient-text">
                  ₺{order.total.toLocaleString("tr-TR")}
                </span>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="w-full sm:w-auto rounded-full gold-gradient-btn px-8 py-3.5 text-xs sm:text-sm font-extrabold text-black shadow-lg"
            >
              Ana Sayfaya Dön →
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
