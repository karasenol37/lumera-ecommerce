"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { calculateShipping } from "@/lib/utils/shipping";
import { getProductImageUrl } from "@/lib/utils/productImage";
import { getWhatsAppLink } from "@/lib/utils/whatsapp";
import {
  calculateCartTotals,
  calculatePriceWithKdv,
  formatTryAmount,
} from "@/lib/utils/tax";

export default function CartPage() {
  const { contactPhone } = useSiteSettings();
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const shippingInfo = calculateShipping(cart);
  const {
    kdvRate,
    subtotalExclKdv,
    kdvAmount,
    subtotalInclKdv,
    cargo,
    grandTotal,
  } = calculateCartTotals(total, shippingInfo.totalCargo);

  return (
    <main className="min-h-screen bg-[#f6f3ee] px-3.5 sm:px-6 py-10 sm:py-16 pb-28 md:pb-16 text-[#181818]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 sm:mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#181818]">
              Alışveriş Sepeti
            </h1>
            <p className="text-[#57534e] text-xs sm:text-sm mt-1 font-normal">
              Sepetinizdeki ürünleri inceleyin ve siparişinizi tamamlayın.
            </p>
          </div>

          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="rounded-full border border-rose-300 bg-rose-50 px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-[11px] sm:text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white cursor-pointer"
            >
              Sepeti Temizle
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-[#e5dfd5] bg-white p-8 sm:p-16 text-center shadow-[0_8px_24px_rgba(24,20,15,0.05)]">
            <div className="mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#f6f3ee] text-3xl sm:text-4xl mb-4">
              🛒
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#181818]">
              Sepetinizde Henüz Ürün Bulunmuyor
            </h2>

            <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-[#57534e] max-w-md mx-auto font-normal">
              Lüks hamak, şezlong, şemsiye ve ateş çukuru koleksiyonumuzu keşfederek alışverişe başlayabilirsiniz.
            </p>

            <Link
              href="/"
              className="mt-6 sm:mt-8 inline-block rounded-full gold-gradient-btn px-6 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold text-black shadow-lg"
            >
              Koleksiyonu Keşfet →
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:gap-10 lg:grid-cols-3">
            {/* Ürünler Listesi */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl border border-[#e5dfd5] bg-white p-4 sm:p-6 shadow-[0_6px_20px_rgba(24,20,15,0.05)] transition-all hover:border-[#b89152]/60"
                >
                  <div className="flex gap-4 items-start">
                    <img
                      src={getProductImageUrl(item.image, item.name, 1)}
                      alt={item.name}
                      title={item.name}
                      className="h-20 w-20 sm:h-32 sm:w-32 rounded-xl object-contain bg-[#f1ece4] p-1 border border-[#e5dfd5] shrink-0"
                    />

                    <div className="flex flex-1 flex-col justify-between w-full min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-sm sm:text-xl font-bold text-[#181818] group-hover:text-[#9e773b] transition line-clamp-2">
                            {item.name}
                          </h2>

                          {item.selectedMaterial && (
                            <span className="inline-block mt-1 text-[11px] font-semibold text-[#9e773b] bg-[#f6f3ee] border border-[#d9cbb7] rounded-full px-2.5 py-0.5">
                              Materyal: {item.selectedMaterial}
                            </span>
                          )}

                          <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm font-semibold gold-gradient-text">
                            ₺{formatTryAmount(item.price)}{" "}
                            <span className="text-[11px] font-bold text-[#57534e]">
                              +KDV
                            </span>
                          </p>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.id, item.selectedMaterial)}
                          className="p-1 sm:p-2 text-[11px] sm:text-xs font-semibold text-rose-600 hover:text-rose-700 transition shrink-0 cursor-pointer"
                          title="Ürünü Sil"
                        >
                          ✕ Sil
                        </button>
                      </div>

                      <div className="mt-3 sm:mt-6 flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 sm:gap-3 bg-[#f6f3ee] rounded-full border border-[#e5dfd5] px-2 sm:px-3 py-1 sm:py-1.5">
                          <button
                            onClick={() => decreaseQuantity(item.id, item.selectedMaterial)}
                            className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-white text-[#181818] font-bold hover:bg-[#c8a165] hover:text-black transition text-xs sm:text-sm shadow-sm cursor-pointer"
                          >
                            −
                          </button>

                          <span className="w-6 sm:w-8 text-center text-xs sm:text-sm font-bold text-[#181818]">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => increaseQuantity(item.id, item.selectedMaterial)}
                            className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-white text-[#181818] font-bold hover:bg-[#c8a165] hover:text-black transition text-xs sm:text-sm shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] sm:text-xs text-[#78716c] block">
                            Ara Toplam (KDV Hariç)
                          </span>
                          <span className="text-sm sm:text-lg font-extrabold text-[#181818]">
                            ₺{formatTryAmount(item.price * item.quantity)}{" "}
                            <span className="text-[11px] sm:text-xs font-bold text-[#57534e]">
                              +KDV
                            </span>
                          </span>
                          <span className="block text-[10px] sm:text-xs font-semibold text-[#9e773b] mt-0.5">
                            KDV Dahil (%{kdvRate}): ₺
                            {formatTryAmount(
                              calculatePriceWithKdv(item.price * item.quantity)
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-[#d9cbb7] bg-white px-5 sm:px-6 py-2.5 sm:py-3 text-xs font-semibold text-[#181818] transition hover:border-[#b89152] hover:text-[#9e773b]"
              >
                ← Alışverişe Devam Et
              </Link>
            </div>

            {/* Sipariş Özeti */}
            <div className="h-fit rounded-2xl border border-[#e5dfd5] bg-white p-8 shadow-[0_8px_24px_rgba(24,20,15,0.06)]">
              <h2 className="text-2xl font-bold text-[#181818] border-b border-[#eee8df] pb-4">
                Sipariş Özeti
              </h2>

              <div className="mt-6 space-y-3.5 text-sm">
                <div className="flex justify-between text-[#57534e]">
                  <span>Toplam Ürün Adedi</span>
                  <span className="font-semibold text-[#181818]">{totalQuantity} adet</span>
                </div>

                <div className="flex justify-between text-[#57534e]">
                  <span>Ara Toplam (KDV Hariç)</span>
                  <span className="font-semibold text-[#181818]">
                    ₺{formatTryAmount(subtotalExclKdv)}
                  </span>
                </div>

                <div className="flex justify-between items-center rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] px-3 py-2.5 text-[#3f3b36]">
                  <span className="font-medium">KDV Tutarı (%{kdvRate})</span>
                  <span className="font-bold text-[#9e773b]">
                    + ₺{formatTryAmount(kdvAmount)}
                  </span>
                </div>

                <div className="flex justify-between text-[#57534e]">
                  <span>KDV Dahil Ürün Toplamı</span>
                  <span className="font-semibold text-[#181818]">
                    ₺{formatTryAmount(subtotalInclKdv)}
                  </span>
                </div>

                <div className="flex flex-col gap-1 text-[#57534e]">
                  <div className="flex justify-between items-center">
                    <span>Kargo Ücreti</span>
                    {cargo === 0 ? (
                      <span className="text-emerald-700 font-bold">Ücretsiz Kargo</span>
                    ) : (
                      <span className="font-semibold text-[#181818]">
                        ₺{formatTryAmount(cargo)}
                      </span>
                    )}
                  </div>
                  {!shippingInfo.isFree && (
                    <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-1 leading-relaxed">
                      💡 {shippingInfo.breakdown}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#eee8df] pt-4 flex items-end justify-between text-[#181818]">
                  <div>
                    <span className="block text-lg sm:text-xl font-extrabold leading-tight">
                      Genel Toplam
                    </span>
                    <span className="block text-[11px] font-medium text-[#78716c]">
                      %{kdvRate} KDV dahildir
                    </span>
                  </div>
                  <span className="text-xl sm:text-2xl font-extrabold gold-gradient-text">
                    ₺{formatTryAmount(grandTotal)}
                  </span>
                </div>
              </div>

              {/* WhatsApp Direct Order Button */}
              <div className="mt-8 space-y-3">
                <a
                  href={getWhatsAppLink(
                    contactPhone,
                    `Merhaba LUMERA, sepetimdeki şu ürünleri sipariş vermek istiyorum:\n\n` +
                      cart
                        .map(
                          (item, idx) =>
                            `${idx + 1}. ${item.name}${item.selectedMaterial ? ` [Materyal: ${item.selectedMaterial}]` : ""} (${item.quantity} Adet) - ₺${formatTryAmount(
                              item.price * item.quantity
                            )} +KDV`
                        )
                        .join("\n") +
                      `\n\nAra Toplam (KDV Hariç): ₺${formatTryAmount(subtotalExclKdv)}` +
                      `\nKDV (%${kdvRate}): ₺${formatTryAmount(kdvAmount)}` +
                      `\nKDV Dahil Ürün Toplamı: ₺${formatTryAmount(subtotalInclKdv)}` +
                      `\nKargo: ${
                        cargo === 0 ? "Ücretsiz" : `₺${formatTryAmount(cargo)}`
                      }\n*Genel Toplam (KDV Dahil): ₺${formatTryAmount(grandTotal)}*`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-full bg-[#25D366] py-4 text-center text-xs sm:text-sm font-extrabold text-black shadow-lg hover:bg-[#20bd5a] hover:scale-[1.02] transition"
                >
                  <span className="text-base">💬</span>
                  <span>WhatsApp ile Sipariş Ver</span>
                </a>

                <Link
                  href="/checkout"
                  className="flex items-center justify-center gap-2 w-full rounded-full bg-[#0e0e0e] py-3.5 text-center text-xs font-bold text-[#e5c184] hover:bg-[#1e1e1e] transition shadow-md"
                >
                  <span>📝 Teslimat Adresi Girerek Sipariş Ver →</span>
                </Link>
              </div>

              <div className="mt-5 rounded-xl bg-[#f6f3ee] p-3.5 border border-[#e5dfd5] text-center">
                <p className="text-[11px] text-[#57534e] leading-relaxed font-normal">
                  ✨ Siparişleriniz <strong className="text-[#181818]">WhatsApp</strong> ve <strong className="text-[#181818]">Müşteri Temsilcimiz</strong> üzerinden anında teyit edilerek hazırlanır.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}