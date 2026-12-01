import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { getProductImageUrl } from "@/lib/utils/productImage";
import FavoriteButton from "./FavoriteButton";

type ProductCardProps = {
  id: number;
  slug: string;
  name: string;
  price: number;
  oldPrice: number;
  stock: number;
  image: string;
  freeShipping?: boolean;
  shippingFee?: number;
};

export default function ProductCard({
  id,
  name,
  price,
  oldPrice,
  stock,
  image,
  freeShipping = true,
  shippingFee = 0,
}: ProductCardProps) {
  const isFree = freeShipping === true && shippingFee === 0;
  const productImageUrl = getProductImageUrl(image, name, 1);

  const discount =
    oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : 0;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e5dfd5] bg-white shadow-[0_6px_24px_rgba(24,20,15,0.05)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#b89152]/70 hover:shadow-[0_18px_36px_rgba(24,20,15,0.1)]">
      {/* Küçültülmüş Zarif Rozetler (İndirim, Stok, Ücretsiz Kargo) */}
      <div className="absolute left-2 top-2 z-10 flex flex-col items-start gap-1 pointer-events-none">
        {discount > 0 && (
          <span className="w-fit rounded-full bg-gradient-to-r from-[#e5c184] to-[#c8a165] px-1.5 py-0.5 text-[8px] sm:text-[9px] font-bold leading-none text-black shadow-sm">
            -%{discount}
          </span>
        )}

        <span
          className={`w-fit rounded-full px-1.5 py-0.5 text-[8px] sm:text-[9px] font-semibold leading-none backdrop-blur-md border ${
            stock > 0
              ? "bg-white/90 text-emerald-700 border-emerald-600/30"
              : "bg-white/90 text-rose-700 border-rose-600/30"
          }`}
        >
          {stock > 0 ? `Stok: ${stock}` : "Tükendi"}
        </span>

        {isFree && (
          <span className="w-fit rounded-full bg-emerald-600 text-white px-1.5 py-0.5 text-[7px] sm:text-[8px] font-semibold uppercase tracking-wide leading-none shadow-sm">
            Ücretsiz Kargo
          </span>
        )}
      </div>

      {/* Favorite Button Overlay */}
      <div className="absolute right-2 top-2 sm:right-3 sm:top-3 z-10">
        <FavoriteButton
          id={id}
          name={name}
          price={price}
          image={productImageUrl}
        />
      </div>

      {/* Image Container - Yüklenen görselin orijinal en-boy oranı korunur */}
      <Link href={`/product/${id}`} className="block overflow-hidden">
        <div className="relative aspect-square w-full overflow-hidden bg-[#f1ece4] p-2.5 sm:p-4 flex items-center justify-center">
          <img
            src={productImageUrl}
            alt={name}
            title={name}
            className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Quick View Button (Desktop only hover) */}
          <div className="hidden sm:flex absolute inset-0 items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100 backdrop-blur-[1.5px]">
            <span className="translate-y-4 rounded-full border border-[#c8a165] bg-[#0e0e0e]/95 px-5 py-2 text-xs font-semibold text-[#e5c184] shadow-lg transition-all duration-300 group-hover:translate-y-0 hover:bg-[#c8a165] hover:text-black">
              Ürünü İncele →
            </span>
          </div>
        </div>
      </Link>

      {/* Content Info */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div>
          <Link href={`/product/${id}`}>
            <h3 className="line-clamp-2 text-xs sm:text-base font-bold text-[#181818] transition-colors duration-200 group-hover:text-[#9e773b] leading-snug min-h-[2rem] sm:min-h-[2.75rem]">
              {name}
            </h3>
          </Link>

          <div className="mt-1 sm:mt-1.5 flex items-center gap-1 text-[10px] sm:text-xs text-amber-500">
            <span>★★★★★</span>
            <span className="text-[#78716c] ml-0.5 text-[9px] sm:text-xs">
              (5.0)
            </span>
          </div>
        </div>

        <div className="mt-2.5 sm:mt-4 border-t border-[#eee8df] pt-2.5 sm:pt-3.5">
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 flex-wrap">
            <div className="flex items-baseline gap-1">
              <span className="text-sm sm:text-xl font-extrabold gold-gradient-text">
                {formatPrice(price)}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-[#57534e]">
                +KDV
              </span>
            </div>
            {oldPrice > price && (
              <span className="text-[10px] sm:text-xs text-[#78716c] line-through">
                {formatPrice(oldPrice)}
              </span>
            )}
          </div>

          <div className="mt-2 sm:mt-3 flex items-center justify-between text-[10px] sm:text-xs">
            <span className="text-[#78716c] text-[9px] sm:text-xs truncate">
              Premium Seri
            </span>
            <Link
              href={`/product/${id}`}
              className="font-bold text-[#9e773b] hover:underline shrink-0"
            >
              İncele →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
