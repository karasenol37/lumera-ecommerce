import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import FavoritesView from "./FavoritesView";

export default function ClientFavoritesPage() {
  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <HeaderWrapper />
      <FavoritesView />
      <Footer />
    </div>
  );
}