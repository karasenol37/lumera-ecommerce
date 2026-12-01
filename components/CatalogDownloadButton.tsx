"use client";

import { useState } from "react";
import { generateAndDownloadCatalogPdf } from "@/lib/utils/catalogPdfGenerator";
import { DEFAULT_CATALOG_BUTTON_TEXT } from "@/lib/utils/whatsapp";

interface CatalogDownloadButtonProps {
  variant?: "section" | "footer" | "admin-pricelist" | "admin-catalog";
  buttonText?: string;
}

export default function CatalogDownloadButton({
  variant = "section",
  buttonText = DEFAULT_CATALOG_BUTTON_TEXT,
}: CatalogDownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);

  async function handleDownload(mode: "catalog" | "pricelist") {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.products)) {
        throw new Error("Ürün verileri alınamadı.");
      }

      if (data.products.length === 0) {
        alert("PDF oluşturmak için sistemde yayında olan aktif ürün bulunamadı.");
        return;
      }

      await generateAndDownloadCatalogPdf({
        mode,
        products: data.products,
        meta: {
          title:
            data.settings?.catalogButtonText ||
            buttonText ||
            DEFAULT_CATALOG_BUTTON_TEXT,
          contactPhone: data.settings?.contactPhone,
          contactEmail: data.settings?.contactEmail,
          contactAddress: data.settings?.contactAddress,
        },
      });
    } catch (error) {
      console.error("PDF oluşturma hatası:", error);
      alert("PDF oluşturulurken bir sorun oluştu, lütfen tekrar deneyin.");
    } finally {
      setDownloading(false);
    }
  }

  if (variant === "admin-pricelist") {
    return (
      <button
        type="button"
        onClick={() => handleDownload("pricelist")}
        disabled={downloading}
        className="inline-flex items-center gap-2 rounded-full border border-[#c8a165] bg-[#c8a165]/15 px-5 py-3 text-xs sm:text-sm font-extrabold text-[#e5c184] hover:bg-[#c8a165] hover:text-black transition shadow-lg disabled:opacity-60 cursor-pointer"
      >
        <span>{downloading ? "⏳" : "📄"}</span>
        <span>
          {downloading
            ? "PDF Hazırlanıp İndiriliyor..."
            : "Ürünler Özet Özellikler & Fiyat Listesi (PDF İndir)"}
        </span>
      </button>
    );
  }

  if (variant === "admin-catalog") {
    return (
      <button
        type="button"
        onClick={() => handleDownload("catalog")}
        disabled={downloading}
        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs sm:text-sm font-bold text-zinc-200 hover:border-[#c8a165] hover:text-[#e5c184] transition shadow-lg disabled:opacity-60 cursor-pointer"
      >
        <span>{downloading ? "⏳" : "📕"}</span>
        <span>
          {downloading
            ? "Katalog İndiriliyor..."
            : "Fiyatsız Ayrıntılı Katalog (PDF İndir)"}
        </span>
      </button>
    );
  }

  if (variant === "footer") {
    return (
      <div className="mb-10 sm:mb-14 rounded-3xl border border-[#c8a165]/35 bg-gradient-to-r from-[#181512] via-[#221d17] to-[#181512] p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 text-center md:text-left">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold tracking-[0.25em] text-[#c8a165] uppercase">
            <span>📘</span>
            <span>KURUMSAL PROJE & OTEL / PLAJ KATALOĞU</span>
          </span>
          <h3 className="text-lg sm:text-2xl font-extrabold text-white">
            {buttonText}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 font-light max-w-2xl">
            Tüm koleksiyonlarımızın ayrıntılı teknik özelliklerini, materyal ve ölçü detaylarını içeren fiyatsız dijital kataloğumuzu tek tıkla PDF olarak cihazınıza indirin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleDownload("catalog")}
          disabled={downloading}
          className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-3 rounded-full gold-gradient-btn px-7 py-4 text-xs sm:text-sm font-extrabold text-black shadow-[0_10px_30px_rgba(200,161,101,0.3)] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
        >
          <svg
            className="w-5 h-5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <span>
            {downloading ? "Katalog PDF İndiriliyor..." : buttonText}
          </span>
        </button>
      </div>
    );
  }

  // Default: "section" variant for Home Page
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12">
      <div className="relative overflow-hidden rounded-3xl border border-[#c8a165]/40 bg-gradient-to-br from-[#1b1713] via-[#231e18] to-[#151210] p-7 sm:p-12 shadow-2xl">
        <div className=" -top-24 -right-24 absolute h-72 w-72 rounded-full bg-[#c8a165]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center lg:text-left max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c8a165]/40 bg-[#c8a165]/15 px-4 py-1 text-[10px] sm:text-xs font-extrabold tracking-[0.2em] text-[#e5c184] uppercase">
              <span>🏖️</span>
              <span>2027 DİJİTAL ÜRÜN KATALOĞU (PDF)</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
              {buttonText}
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
              Otel, plaj, resort ve lüks dış mekan projeleriniz için hazırlanan; ürün görselleri, materyal bilgileri, ölçüler ve ayrıntılı teknik özellikleri içeren fiyatsız kataloğumuzu doğrudan PDF olarak indirin.
            </p>
          </div>

          <div className="w-full lg:w-auto shrink-0 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownload("catalog")}
              disabled={downloading}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-3 rounded-full gold-gradient-btn px-8 py-4.5 text-xs sm:text-sm font-black text-black shadow-[0_12px_35px_rgba(200,161,101,0.35)] hover:scale-[1.03] active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
            >
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span>
                {downloading ? "PDF Hazırlanıp İndiriliyor..." : buttonText}
              </span>
            </button>
            <span className="text-[11px] text-zinc-400">
              📄 Tek tıkla doğrudan PDF olarak cihazınıza iner
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

