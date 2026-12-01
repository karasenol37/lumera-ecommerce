"use client";

import { createContext, useContext } from "react";
import {
  DEFAULT_CATALOG_BUTTON_TEXT,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_CONTACT_PHONE,
  normalizeWhatsAppNumber,
  resolveContactEmail,
  resolveContactPhone,
  resolveWhatsAppNumber,
} from "@/lib/utils/whatsapp";

export interface SiteSettingsContextValue {
  settings: Record<string, string>;
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  catalogButtonText: string;
}

const defaultValue: SiteSettingsContextValue = {
  settings: {},
  contactPhone: DEFAULT_CONTACT_PHONE,
  whatsappNumber: normalizeWhatsAppNumber(DEFAULT_CONTACT_PHONE),
  contactEmail: DEFAULT_CONTACT_EMAIL,
  catalogButtonText: DEFAULT_CATALOG_BUTTON_TEXT,
};

const SiteSettingsContext = createContext<SiteSettingsContextValue>(defaultValue);

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: Record<string, string>;
  children: React.ReactNode;
}) {
  const contactPhone = resolveContactPhone(initialSettings);
  const whatsappNumber = resolveWhatsAppNumber(initialSettings);
  const contactEmail = resolveContactEmail(initialSettings);
  const catalogButtonText =
    initialSettings?.catalogButtonText?.trim() || DEFAULT_CATALOG_BUTTON_TEXT;

  return (
    <SiteSettingsContext.Provider
      value={{
        settings: initialSettings || {},
        contactPhone,
        whatsappNumber,
        contactEmail,
        catalogButtonText,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettingsContextValue {
  return useContext(SiteSettingsContext);
}

