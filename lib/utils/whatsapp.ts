export const DEFAULT_CONTACT_PHONE = "0535 874 69 09";
export const DEFAULT_WHATSAPP_NUMBER = "905358746909";
export const DEFAULT_CONTACT_EMAIL = "lumeratasarim@gmail.com";
export const DEFAULT_CATALOG_BUTTON_TEXT =
  "2027 Otel ve Plaj Dış Mekan Trendleri Kataloğumuzu İndirin";

/**
 * Normalizes a Turkish or international phone number into WhatsApp wa.me format (digits only, with country code).
 * Examples:
 *  - "0535 874 69 09" -> "905358746909"
 *  - "+90 (535) 874 69 09" -> "905358746909"
 *  - "5358746909" -> "905358746909"
 *  - "00905358746909" -> "905358746909"
 */
export function normalizeWhatsAppNumber(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) {
    return DEFAULT_WHATSAPP_NUMBER;
  }

  let cleaned = digits;
  if (cleaned.startsWith("00")) {
    cleaned = cleaned.slice(2);
  }

  // Turkish 11-digit format starting with 0 (e.g. 05XXXXXXXXX)
  if (cleaned.length === 11 && cleaned.startsWith("0")) {
    return `90${cleaned.slice(1)}`;
  }

  // Turkish 10-digit format without leading 0 (e.g. 5XXXXXXXXX)
  if (cleaned.length === 10 && cleaned.startsWith("5")) {
    return `90${cleaned}`;
  }

  return cleaned;
}

/**
 * Resolves the active display phone number from site settings.
 */
export function resolveContactPhone(
  settings?: Record<string, string> | null
): string {
  const contactPhone = settings?.contactPhone?.trim();
  if (contactPhone) return contactPhone;
  const whatsappNumber = settings?.whatsappNumber?.trim();
  if (whatsappNumber) return whatsappNumber;
  return DEFAULT_CONTACT_PHONE;
}

/**
 * Resolves the active WhatsApp number (wa.me digits) from site settings.
 * Prioritizes contactPhone so changes to "WhatsApp / Telefon Numarası" in Admin Settings immediately take effect everywhere.
 */
export function resolveWhatsAppNumber(
  settings?: Record<string, string> | null
): string {
  const primary = settings?.contactPhone?.trim() || settings?.whatsappNumber?.trim();
  return normalizeWhatsAppNumber(primary);
}

/**
 * Resolves the active contact email from site settings.
 */
export function resolveContactEmail(
  settings?: Record<string, string> | null
): string {
  return settings?.contactEmail?.trim() || DEFAULT_CONTACT_EMAIL;
}

/**
 * Builds a https://wa.me/<number> URL with an optional pre-filled message.
 */
export function getWhatsAppLink(
  phoneOrSettings?: string | Record<string, string> | null,
  message?: string
): string {
  const number =
    typeof phoneOrSettings === "string" || !phoneOrSettings
      ? normalizeWhatsAppNumber(phoneOrSettings)
      : resolveWhatsAppNumber(phoneOrSettings);

  if (message && message.trim()) {
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${number}`;
}

/**
 * Builds a tel: link from a phone string.
 */
export function getTelLink(phone?: string | null): string {
  const raw = (phone || DEFAULT_CONTACT_PHONE).trim();
  const cleaned = raw.replace(/[^\d+]/g, "");
  return `tel:${cleaned || "05358746909"}`;
}

