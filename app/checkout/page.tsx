"use client";

import PaymentButton from "@/components/PaymentButton";
import { useCart } from "@/context/CartContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { useState } from "react";
import Link from "next/link";
import { calculateShipping } from "@/lib/utils/shipping";
import { getTelLink, getWhatsAppLink } from "@/lib/utils/whatsapp";
import {
  calculateCartTotals,
  calculatePriceWithKdv,
  formatTryAmount,
} from "@/lib/utils/tax";

export default function CheckoutPage() {
  const { cart } = useCart();
  const { contactPhone, contactEmail } = useSiteSettings();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    district: "",
    address: "",
    postalCode: "",
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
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

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  return (
    <main className="min-h-screen bg-[#f6f3ee] px-6 py-16 text-[#181818]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#9e773b] hover:underline mb-4"
          >
            ← Sepete Dön
          </Link>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#181818]">
            Teslimat & Ödeme Bilgileri
          </h1>
          <p className="text-[#57534e] text-sm mt-2 font-normal">
            Lütfen siparişinizin teslim edileceği adres bilgilerini eksiksiz giriniz.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-3">
          {/* FORM */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="lg:col-span-2 rounded-2xl border border-[#e5dfd5] bg-white p-8 shadow-[0_8px_24px_rgba(24,20,15,0.06)]"
          >
            <h2 className="text-xl font-bold text-[#181818] mb-6 border-b border-[#eee8df] pb-4">
              1. Teslimat Adresi
            </h2>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  Ad Soyad *
                </label>
                <input
                  name="fullName"
                  placeholder="Ahmet Yılmaz"
                  value={form.fullName}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  Telefon Numarası *
                </label>
                <input
                  name="phone"
                  placeholder="0532 000 00 00"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  E-posta Adresi *
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="ahmet@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  İl *
                </label>
                <input
                  name="city"
                  placeholder="İstanbul"
                  value={form.city}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  İlçe
                </label>
                <input
                  name="district"
                  placeholder="Kadıköy"
                  value={form.district}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#57534e] mb-2">
                  Posta Kodu
                </label>
                <input
                  name="postalCode"
                  placeholder="34700"
                  value={form.postalCode}
                  onChange={handleChange}
                  className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-xs font-semibold text-[#57534e] mb-2">
                Açık Adres (Mahalle, Cadde, Sokak, Bina No) *
              </label>
              <textarea
                name="address"
                placeholder="Örn: Moda Cad. No: 12 Daire: 4 Kadıköy/İstanbul"
                value={form.address}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] p-4 text-sm text-[#181818] placeholder:text-[#8a8277] focus:border-[#b89152] focus:ring-2 focus:ring-[#b89152]/20 outline-none transition-all"
              />
            </div>

            <div className="mt-8 border-t border-[#eee8df] pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#181818]">
                  2. Sipariş Onayı & Ödeme Seçenekleri
                </h2>
              </div>

              {/* Notice regarding current order mode */}
              <div className="rounded-2xl border border-[#d9cbb7] bg-[#f6f3ee] p-4 text-xs text-[#3f3b36] leading-relaxed space-y-1">
                <p className="font-bold text-[#9e773b] flex items-center gap-1.5">
                  <span>ℹ️</span>
                  <span>WhatsApp & Müşteri Temsilcisi ile Hızlı Sipariş</span>
                </p>
                <p className="text-[#57534e] font-normal">
                  Sipariş bilgileriniz doğrudan atölye yetkilimize iletilir. Temsilcimiz teslimat detaylarını sizinle teyit ederek siparişinizi hemen işleme alır. (Online kredi kartı pos entegrasyonu onay sürecindedir.)
                </p>
              </div>

              {/* WhatsApp Order Action */}
              <a
                href={
                  form.fullName && form.phone
                    ? getWhatsAppLink(
                        contactPhone,
                        `*LUMERA DIŞ MEKAN SİPARİŞİ*\n\n` +
                          `*Müşteri Bilgileri:*\n` +
                          `• Ad Soyad: ${form.fullName}\n` +
                          `• Telefon: ${form.phone}\n` +
                          `• E-posta: ${form.email || "Belirtilmedi"}\n` +
                          `• İl/İlçe: ${form.city || "-"} / ${form.district || "-"}\n` +
                          `• Açık Adres: ${form.address || "-"}\n\n` +
                          `*Sipariş Edilen Ürünler:*\n` +
                          cart
                            .map(
                              (i, idx) =>
                                `${idx + 1}. ${i.name}${i.selectedMaterial ? ` [Materyal: ${i.selectedMaterial}]` : ""} (${i.quantity} Adet) - ₺${formatTryAmount(
                                  i.price * i.quantity
                                )} +KDV`
                            )
                            .join("\n") +
                          `\n\n*Ara Toplam (KDV Hariç):* ₺${formatTryAmount(subtotalExclKdv)}` +
                          `\n*KDV (%${kdvRate}):* ₺${formatTryAmount(kdvAmount)}` +
                          `\n*KDV Dahil Ürün Toplamı:* ₺${formatTryAmount(subtotalInclKdv)}` +
                          `\n*Kargo:* ${cargo === 0 ? "Ücretsiz" : `₺${formatTryAmount(cargo)}`}` +
                          `\n*Genel Toplam (KDV Dahil): ₺${formatTryAmount(grandTotal)}*`
                      )
                    : "#"
                }
                onClick={(e) => {
                  if (!form.fullName.trim() || !form.phone.trim()) {
                    e.preventDefault();
                    alert("Lütfen en az Ad Soyad ve Telefon numaranızı giriniz.");
                  }
                }}
                target={form.fullName && form.phone ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 w-full rounded-full bg-[#25D366] py-4 px-6 text-sm font-extrabold text-black shadow-lg hover:bg-[#20bd5a] hover:scale-[1.01] transition duration-200"
              >
                <span className="text-lg">💬</span>
                <span>WhatsApp ile Siparişi Tamamla & Gönder</span>
              </a>

              {/* Direct Call / Contact alternative */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-[#57534e]">
                <a
                  href={getTelLink(contactPhone)}
                  className="flex items-center gap-1.5 hover:text-[#9e773b] transition"
                >
                  <span>📞 Telefonla Sipariş:</span>
                  <strong className="text-[#181818]">{contactPhone}</strong>
                </a>
                <span className="hidden sm:inline text-[#c8bfb2]">•</span>
                <a
                  href={`mailto:${contactEmail}?subject=Lumera Sipariş Talebi - ${encodeURIComponent(form.fullName || "Müşteri")}`}
                  className="flex items-center gap-1.5 hover:text-[#9e773b] transition"
                >
                  <span>✉️ E-posta:</span>
                  <span>{contactEmail}</span>
                </a>
              </div>
            </div>
          </form>

          {/* SİPARİŞ ÖZETİ */}
          <div className="h-fit rounded-2xl border border-[#e5dfd5] bg-white p-8 shadow-[0_8px_24px_rgba(24,20,15,0.06)]">
            <h2 className="text-2xl font-bold text-[#181818] border-b border-[#eee8df] pb-4">
              Sipariş Özeti
            </h2>

            <div className="mt-6 space-y-4 max-h-80 overflow-y-auto pr-2">
              {cart.map((item, index) => (
                <div
                  key={`${item.id}-${item.selectedMaterial || ""}-${index}`}
                  className="flex items-center justify-between text-sm py-2 border-b border-[#eee8df]"
                >
                  <div>
                    <p className="font-semibold text-[#181818]">{item.name}</p>
                    {item.selectedMaterial && (
                      <p className="text-[11px] text-[#9e773b]">Materyal: {item.selectedMaterial}</p>
                    )}
                    <p className="text-xs text-[#78716c]">{item.quantity} Adet</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-[#9e773b] block">
                      ₺{formatTryAmount(item.price * item.quantity)}{" "}
                      <span className="text-[10px] font-semibold text-[#57534e]">
                        +KDV
                      </span>
                    </span>
                    <span className="text-[10px] text-[#78716c] block">
                      KDV Dahil: ₺
                      {formatTryAmount(
                        calculatePriceWithKdv(item.price * item.quantity)
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-[#57534e]">
                <span>Ara Toplam (KDV Hariç)</span>
                <span className="text-[#181818] font-medium">
                  ₺{formatTryAmount(subtotalExclKdv)}
                </span>
              </div>

              <div className="flex justify-between items-center rounded-xl bg-[#f6f3ee] border border-[#e5dfd5] px-3 py-2 text-[#3f3b36]">
                <span className="font-medium">KDV Tutarı (%{kdvRate})</span>
                <span className="font-bold text-[#9e773b]">
                  + ₺{formatTryAmount(kdvAmount)}
                </span>
              </div>

              <div className="flex justify-between text-[#57534e]">
                <span>KDV Dahil Ürün Toplamı</span>
                <span className="text-[#181818] font-medium">
                  ₺{formatTryAmount(subtotalInclKdv)}
                </span>
              </div>

              <div className="flex flex-col gap-1 text-[#57534e]">
                <div className="flex justify-between items-center">
                  <span>Kargo Ücreti</span>
                  {cargo === 0 ? (
                    <span className="text-emerald-700 font-semibold">Ücretsiz Kargo</span>
                  ) : (
                    <span className="text-[#181818] font-semibold">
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
                  <span className="block text-lg font-extrabold leading-tight">
                    Genel Toplam
                  </span>
                  <span className="block text-[11px] font-medium text-[#78716c]">
                    %{kdvRate} KDV dahildir
                  </span>
                </div>
                <span className="text-xl font-extrabold gold-gradient-text">
                  ₺{formatTryAmount(grandTotal)}
                </span>
              </div>
            </div>

            <div className="mt-8 text-center text-xs text-[#78716c] flex items-center justify-center gap-2">
              <span>🔒 256-Bit Güvenli SSL Ödemesi</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}