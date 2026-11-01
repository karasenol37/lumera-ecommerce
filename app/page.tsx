import type { Metadata } from "next";
import HeaderWrapper from "@/components/HeaderWrapper";
import Categories from "@/components/Categories";
import BrandStory from "@/components/BrandStory";
import ProductList from "@/components/ProductList";
import Advantages from "@/components/Advantages";
import Footer from "@/components/Footer";
import { getSiteUrl, SITE_NAME, SITE_DEFAULT_DESCRIPTION } from "@/lib/seo";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: `${SITE_NAME} | Lüks Ahşap Bahçe Mobilyaları, Hamak & Şezlong`,
  description: SITE_DEFAULT_DESCRIPTION,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: `${SITE_NAME} | Premium Ahşap Bahçe Mobilyaları & Lüks Outdoor`,
    description: SITE_DEFAULT_DESCRIPTION,
    url: siteUrl,
    siteName: SITE_NAME,
    locale: "tr_TR",
    type: "website",
  },
};

export default async function Home() {
  return (
    <div className="min-h-screen bg-transparent text-[#f7f3eb] flex flex-col justify-between">
      <HeaderWrapper />
      <main className="flex-1 pt-6">
        <Categories />
        <ProductList />
        <BrandStory />
        <Advantages />
      </main>
      <Footer />
    </div>
  );
}
