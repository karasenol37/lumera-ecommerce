import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/actions/session";
import { getSiteSettings, updateSiteSettings } from "@/lib/services/settingsService";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Ayarlar alınamadı." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 403 });
    }

    const body = await req.json();
    const { settings } = body;

    if (!settings || typeof settings !== "object") {
      return NextResponse.json(
        { error: "Geçersiz ayar verisi." },
        { status: 400 }
      );
    }

    const normalizedSettings: Record<string, string> = {};
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined && value !== null) {
        normalizedSettings[key] = String(value);
      }
    }

    // WhatsApp numarasını contactPhone değerine göre otomatik senkronize et
    if (normalizedSettings.contactPhone && normalizedSettings.contactPhone.trim()) {
      normalizedSettings.whatsappNumber = normalizeWhatsAppNumber(
        normalizedSettings.contactPhone
      );
    } else if (
      normalizedSettings.whatsappNumber &&
      normalizedSettings.whatsappNumber.trim()
    ) {
      normalizedSettings.whatsappNumber = normalizeWhatsAppNumber(
        normalizedSettings.whatsappNumber
      );
    }

    const success = await updateSiteSettings(normalizedSettings);
    if (!success) {
      return NextResponse.json(
        { error: "Ayarlar veritabanına kaydedilemedi." },
        { status: 500 }
      );
    }

    // Tüm sayfalarda güncel ayarların (WhatsApp numarası, katalog butonu vb.) anında yansıması için önbelleği temizle
    try {
      revalidatePath("/", "layout");
    } catch (revalErr) {
      console.error("Revalidate error:", revalErr);
    }

    return NextResponse.json({
      success: true,
      message: "Ayarlar başarıyla güncellendi ve tüm sayfalara yansıtıldı.",
      settings: normalizedSettings,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Sunucu hatası." },
      { status: 500 }
    );
  }
}
