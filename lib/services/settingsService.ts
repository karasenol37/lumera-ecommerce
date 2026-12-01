import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CATALOG_BUTTON_TEXT,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_WHATSAPP_NUMBER,
  normalizeWhatsAppNumber,
} from "@/lib/utils/whatsapp";

export const DEFAULT_SETTINGS: Record<string, string> = {
  topBannerText: "✨ Doğal Masif Ahşap & El İşçiliği Özel Tasarım Koleksiyonlar",
  announcementBadge: "LUMERA LUXURY COLLECTION",
  contactPhone: DEFAULT_CONTACT_PHONE,
  contactEmail: DEFAULT_CONTACT_EMAIL,
  contactAddress: "Kastamonu / Tosya",
  companyFullAddress: "Organize Sanayi Bölgesi, Marangozlar & Metal Sanayi Sitesi No: 14, Tosya / Kastamonu",
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  catalogButtonText: DEFAULT_CATALOG_BUTTON_TEXT,
  category_image_hamak: "/images/categories/hamak.jpg",
  category_image_sezlong: "/images/categories/sezlong.jpg",
  category_image_semsiye: "/images/categories/semsiye.jpg",
  category_image_ates_cukuru: "/images/categories/ates-cukuru.jpg",
  category_image_tamamlayici: "/images/categories/tamamlayici-urunler.jpg",
  heroBadge: "LUMERA PREMIUM OUTDOOR 2026",
  heroTitle: "Gölgede Zarafet & Konfor",
  heroSubtitle:
    "Açık hava yaşam alanlarınızı, doğal masif ahşap ve üst düzey el işçiliğiyle üretilmiş ultra-lüks bir dinlenme vahasına dönüştürün.",
  brandTagline: "Gölgede zarafet, dinlenmede ayrıcalık.",
  onlinePaymentActive: "false",
};

export async function getSiteSettings(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") {
    return DEFAULT_SETTINGS;
  }

  try {
    const siteSettingModel = (prisma as any).siteSetting;
    if (!siteSettingModel) {
      return DEFAULT_SETTINGS;
    }
    const settings = await siteSettingModel.findMany();
    const result: Record<string, string> = { ...DEFAULT_SETTINGS };

    if (Array.isArray(settings)) {
      for (const item of settings) {
        if (item && item.key && item.value !== undefined && item.value !== null) {
          result[item.key] = item.value;
        }
      }
    }

    // contactPhone güncellendiyse whatsappNumber alanını da her zaman senkronize tut
    if (result.contactPhone && result.contactPhone.trim()) {
      result.whatsappNumber = normalizeWhatsAppNumber(result.contactPhone);
    }

    return result;
  } catch (error) {
    console.error("Error fetching site settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function updateSiteSettings(
  settings: Record<string, string>
): Promise<boolean> {
  if (typeof window !== "undefined") {
    return false;
  }

  try {
    const siteSettingModel = (prisma as any).siteSetting;
    if (!siteSettingModel) {
      return false;
    }
    const entries = Object.entries(settings);
    for (const [key, value] of entries) {
      await siteSettingModel.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    return true;
  } catch (error) {
    console.error("Error updating site settings:", error);
    return false;
  }
}
