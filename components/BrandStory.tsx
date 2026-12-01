export default function BrandStory() {
  return (
    <section className="relative bg-transparent px-4 sm:px-6 py-14 sm:py-24 text-[#181818] border-t border-[#e5dfd5] overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-8 sm:gap-16 md:grid-cols-2 items-center">
        <div>
          <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.3em] text-[#9e773b] uppercase">
            LUMERA BRAND STORY
          </span>

          <h2 className="mt-2 sm:mt-4 text-2xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-[#181818]">
            Doğadan İlham Alan <br className="hidden sm:inline" />
            <span className="gold-gradient-text">Zamansız Tasarımlar</span>
          </h2>

          <p className="mt-4 sm:mt-6 text-sm sm:text-base leading-relaxed text-[#3f3b36] font-normal">
            LUMERA, masif doğal ahşabın sıcaklığını ve dayanıklılığını modern mimari tasarım anlayışıyla buluşturur.
          </p>

          <p className="mt-2 sm:mt-4 text-xs sm:text-base leading-relaxed text-[#57534e] font-normal">
            Açık hava yaşam alanları, geniş teraslar ve havuz başı mekanlar için dış koşullara dirençli, estetik ve maksimum konfor sağlayan ultra-lüks dinlenme ürünleri üretiyoruz.
          </p>

          <div className="mt-6 sm:mt-8 flex items-center gap-6 sm:gap-8 border-t border-[#e5dfd5] pt-6 sm:pt-8">
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold gold-gradient-text block">%100</span>
              <span className="text-[11px] sm:text-xs text-[#57534e] font-medium">Doğal Ahşap</span>
            </div>
            <div className="h-8 w-px bg-[#e5dfd5]" />
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold gold-gradient-text block">Köklü Tecrübe</span>
              <span className="text-[11px] sm:text-xs text-[#57534e] font-medium">Usta El İşçiliği</span>
            </div>
          </div>
        </div>

        <div className="relative h-64 sm:h-[450px] overflow-hidden rounded-3xl border border-[#e5dfd5] bg-white shadow-[0_14px_40px_rgba(24,20,15,0.08)] group">
          <img
            src="/images/hero-luxury.jpg"
            alt="LUMERA Brand Story"
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60" />
        </div>
      </div>
    </section>
  );
}