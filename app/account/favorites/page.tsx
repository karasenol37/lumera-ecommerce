import Link from "next/link";
import HeaderWrapper from "@/components/HeaderWrapper";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { getFavorites } from "@/lib/actions/favorite";

interface FavoriteItem {
  id: number;
  product: {
    id: number;
    slug?: string;
    name: string;
    price: number;
    oldPrice?: number;
    stock?: number;
    image: string;
    freeShipping?: boolean;
    shippingFee?: number;
  };
}

export default async function AccountFavoritesPage() {
  const favorites: FavoriteItem[] = await getFavorites();

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#181818] flex flex-col justify-between">
      <HeaderWrapper />

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-20 w-full">
        {/* Page Header */}
        <div className="mb-12 text-center">
          <span className="text-xs font-bold tracking-[0.3em] text-[#9e773b] uppercase">
            LUMERA KOLEKSİYONU
          </span>
          <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold text-[#181818]">
            Favori Ürünlerim
          </h1>
          <p className="mt-4 text-[#57534e] max-w-lg mx-auto text-sm sm:text-base font-normal">
            Beğendiğiniz ve daha sonra incelemek üzere kaydettiğiniz özel tasarım outdoor dinlenme ürünleriniz.
          </p>
        </div>

        {favorites.length === 0 ? (
          /* Empty Favorites State */
          <div className="mx-auto max-w-md rounded-3xl border border-[#e5dfd5] bg-white p-10 sm:p-12 text-center shadow-[0_8px_24px_rgba(24,20,15,0.06)]">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 border border-rose-200 text-rose-500 text-3xl mb-6">
              ♥
            </div>
            <h3 className="text-xl font-bold text-[#181818] mb-2">
              Henüz Favori Ürününüz Yok
            </h3>
            <p className="text-xs sm:text-sm text-[#57534e] mb-8 font-normal leading-relaxed">
              Koleksiyonumuzu keşfederek beğendiğiniz ürünleri üzerlerindeki kalp ikonuna tıklayıp favorilerinize ekleyebilirsiniz.
            </p>
            <Link
              href="/"
              className="inline-block rounded-full gold-gradient-btn px-8 py-3.5 text-xs font-extrabold text-black shadow-lg hover:scale-105 transition-transform"
            >
              Koleksiyonları Keşfet →
            </Link>
          </div>
        ) : (
          /* Favorites Grid */
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-[#e5dfd5] pb-4">
              <span className="text-xs text-[#57534e] font-medium">
                Toplam <strong className="text-[#9e773b]">{favorites.length}</strong> ürün kaydedildi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
              {favorites.map((item: FavoriteItem) => (
                <ProductCard
                  key={item.id}
                  id={item.product.id}
                  slug={item.product.slug || `product-${item.product.id}`}
                  name={item.product.name}
                  price={item.product.price}
                  oldPrice={item.product.oldPrice || item.product.price * 1.2}
                  stock={item.product.stock ?? 10}
                  image={item.product.image}
                  freeShipping={item.product.freeShipping}
                  shippingFee={item.product.shippingFee}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}