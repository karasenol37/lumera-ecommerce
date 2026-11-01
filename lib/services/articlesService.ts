import { prisma } from "@/lib/prisma";
import { createProductImageSlug } from "@/lib/utils/productImage";

export interface InfoArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  image?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

const ARTICLES_SETTING_KEY = "info_articles_json";

export const DEFAULT_INFO_ARTICLES: InfoArticle[] = [
  {
    id: "art-1",
    title: "Masif Ahşap Bahçe Mobilyalarının Bakımı ve Uzun Ömürlü Kullanım Rehberi",
    slug: "masif-ahsap-bahce-mobilyalarinin-bakimi-ve-uzun-omurlu-kullanim-rehberi",
    category: "Ahşap Bakım Rehberi",
    summary:
      "Dış mekanda kullanılan kestane, çam, iroko ve gürgen gibi doğal masif ahşap ürünlerin güneş, yağmur ve neme karşı yıllarca ilk günkü formunu koruması için yapılması gerekenler.",
    image: "/images/categories/sezlong.jpg",
    isPublished: true,
    createdAt: "2026-09-10T10:00:00.000Z",
    updatedAt: "2026-09-10T10:00:00.000Z",
    content: `<h3>Doğal Masif Ahşabın Dış Mekandaki Doğası</h3>
<p>Masif ahşap, yaşayan ve nefes alan %100 doğal bir malzemedir. Bahçe, teras veya havuz başında kullanılan masif ahşap şezlong, hamak standı ve şemsiye gövdeleri doğrudan güneşin UV ışınlarına, çiğe ve mevsimsel nem değişimlerine maruz kalır.</p>
<p>LUMERA olarak ürettiğimiz tüm masif ahşap koleksiyonlarımızda birinci sınıf fırınlanmış ahşap ve su bazlı organik koruyucu vernik/boya kullanıyoruz.</p>
<h3>Yıllık Bakım Adımları</h3>
<ul>
<li><strong>Yüzey Temizliği:</strong> Sezon başında ve sonunda ahşap yüzeyleri sert kimyasallar yerine hafif nemli yumuşak bir bez ve doğal sabunlu su ile silin.</li>
<li><strong>Su Bazlı Bakım Verniği Uygulaması:</strong> Ahşabın su itici özelliğini ve UV direncini tazelemek için yılda 1 kez ince zımpara sonrası su bazlı ahşap bakım verniği uygulamanız ömrünü onlarca yıla uzatır.</li>
<li><strong>Kış Koruması:</strong> Kış aylarında yoğun kar ve don altında bırakmak yerine nefes alabilen koruma kılıfı kullanmak veya kapalı sundurma altında muhafaza etmek ahşap dokusunu korur.</li>
</ul>`,
  },
  {
    id: "art-2",
    title: "Bahçe ve Terasınız İçin Doğru Hamak ve Şezlong Seçimi Nasıl Yapılır?",
    slug: "bahce-ve-terasiniz-icin-dogru-hamak-ve-sezlong-secimi-nasil-yapilir",
    category: "Seçim & Dekorasyon Rehberi",
    summary:
      "Alan ölçüsüne, zemin yapısına ve kullanım alışkanlıklarınıza göre masif ahşap hamak ve ergonomik şezlong seçerken dikkat etmeniz gereken önemli noktalar.",
    image: "/images/categories/hamak.jpg",
    isPublished: true,
    createdAt: "2026-09-15T12:00:00.000Z",
    updatedAt: "2026-09-15T12:00:00.000Z",
    content: `<h3>1. Kullanım Alanınızın Ölçülerini Belirleyin</h3>
<p>Ahşap standlı gondol hamaklar genellikle 320 cm ile 400 cm arasında uzunluğa sahiptir. Hamağın rahat sallanabilmesi ve etrafında güvenli geçiş alanı kalması için stand ölçüsünden en az 50'şer cm boşluk bırakılması önerilir.</p>
<h3>2. Ağaç Türü ve Taşıma Kapasitesi</h3>
<p>Dış mekan mobilyalarında kestane, ladin ve gürgen gibi lif yapısı güçlü fırınlanmış ağaçlar hem yüksek taşıma kapasitesi hem de suya karşı doğal direnç sunar. Tekerlekli şezlong modelleri ise güneşin yönüne göre havuz başında kolayca konum değiştirmenize yardımcı olur.</p>
<h3>3. Dokuma ve Minder Kalitesi</h3>
<p>El örgüsü makrome pamuk ipler terletmeyen hava geçirgen bir yapı sunarken, su itici dış mekan minder kumaşları havuz kenarı kullanımlarında hızlı kuruma avantajı sağlar.</p>`,
  },
  {
    id: "art-3",
    title: "Dış Mekan Ateş Çukuru ve Bahçe Şöminesi Kullanım & Güvenlik Rehberi",
    slug: "dis-mekan-ates-cukuru-ve-bahce-sominesi-kullanim-guvenlik-rehberi",
    category: "Kullanım & Güvenlik",
    summary:
      "Bahçede ve terasta çelik ateş çukuru ile barbekü keyfi yaparken dikkat edilmesi gereken zemin seçimi, yakıt tercihi ve temizlik önerileri.",
    image: "/images/categories/ates-cukuru.jpg",
    isPublished: true,
    createdAt: "2026-09-20T14:30:00.000Z",
    updatedAt: "2026-09-20T14:30:00.000Z",
    content: `<h3>Güvenli Zemin ve Konumlandırma</h3>
<p>Ateş çukurlarınızı taş, beton, seramik veya çakıl gibi yanmaz ve düz bir zemin üzerinde konumlandırın. Ahşap deck veya kuru çim üzerinde kullanacaksanız altına mutlaka ısı yalıtımlı koruyucu tabla yerleştirin.</p>
<h3>Doğru Yakıt Tercihi</h3>
<p>İs ve yoğun duman oluşumunu önlemek için iyi kurutulmuş meşe veya gürgen odunu tercih edin. İlk tutuşturmada parlama yapan sıvı kimyasallar yerine doğal çıra kullanmanız hem güvenliğiniz hem de ızgara lezzetiniz için en doğrusudur.</p>
<h3>Temizlik ve Kül Bakımı</h3>
<p>Ateş tamamen söndükten ve metal gövde soğuduktan sonra biriken külleri temizleyin. Külün metal içinde nemle birlikte uzun süre kalmasını önlemek çelik gövdenin ömrünü uzatır.</p>`,
  },
  {
    id: "art-4",
    title: "Su Bazlı Ahşap Koruyucu Vernik ve Boya Uygulama İpuçları",
    slug: "su-bazli-ahsap-koruyucu-vernik-ve-boya-uygulama-ipuclari",
    category: "Uygulama Rehberi",
    summary:
      "Kokusuz, çevre dostu su bazlı ahşap bakım verniği ile bahçe mobilyalarınızı kendi başınıza kolayca nasıl yenileyebilirsiniz?",
    image: "/images/categories/tamamlayici-urunler.jpg",
    isPublished: true,
    createdAt: "2026-09-25T16:00:00.000Z",
    updatedAt: "2026-09-25T16:00:00.000Z",
    content: `<h3>Neden Su Bazlı Ahşap Verniği?</h3>
<p>Su bazlı ahşap bakım vernikleri, sentetik verniklerin aksine çatlama veya pul pul dökülme yapmaz. Ahşabın gözeneklerine nüfuz ederek nefes almasını sağlar, kokusuzdur ve dış mekan UV ışınlarına karşı esnek bir koruma kalkanı oluşturur.</p>
<h3>Adım Adım Uygulama</h3>
<ul>
<li><strong>1. Hazırlık:</strong> Uygulama yapılacak ahşap yüzeyin kuru, tozsuz ve yağsız olduğundan emin olun. Gerekirse ince bir zımpara ile yüzeyi pürüzsüzleştirin.</li>
<li><strong>2. Karıştırma ve Sürme:</strong> Verniği kullanmadan önce iyice karıştırın. İpek uçlu fırça veya rulo yardımıyla ahşabın damar yönüne paralel olarak ince bir kat halinde sürün.</li>
<li><strong>3. Kuruma Süresi:</strong> Katlar arasında yaklaşık 2-4 saat bekleyin ve tam koruma için 2 kat uygulama yapın.</li>
</ul>`,
  },
];

export function slugifyArticleTitle(title: string): string {
  return createProductImageSlug(title);
}

export async function getArticles(onlyPublished = false): Promise<InfoArticle[]> {
  try {
    const record = await prisma.siteSetting.findUnique({
      where: { key: ARTICLES_SETTING_KEY },
    });

    let articles: InfoArticle[] = DEFAULT_INFO_ARTICLES;

    if (record && record.value) {
      try {
        const parsed = JSON.parse(record.value);
        if (Array.isArray(parsed)) {
          articles = parsed;
        }
      } catch {
        articles = DEFAULT_INFO_ARTICLES;
      }
    } else {
      // Seed default articles into SiteSetting on first read
      try {
        await prisma.siteSetting.upsert({
          where: { key: ARTICLES_SETTING_KEY },
          update: { value: JSON.stringify(DEFAULT_INFO_ARTICLES) },
          create: {
            key: ARTICLES_SETTING_KEY,
            value: JSON.stringify(DEFAULT_INFO_ARTICLES),
          },
        });
      } catch {
        // Ignore write error during static generation
      }
    }

    const sorted = [...articles].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (onlyPublished) {
      return sorted.filter((a) => a.isPublished !== false);
    }
    return sorted;
  } catch (error) {
    console.error("Error fetching info articles:", error);
    return onlyPublished
      ? DEFAULT_INFO_ARTICLES.filter((a) => a.isPublished)
      : DEFAULT_INFO_ARTICLES;
  }
}

export async function getArticleBySlug(
  slugOrId: string
): Promise<InfoArticle | null> {
  const articles = await getArticles(false);
  const decoded = decodeURIComponent(slugOrId);
  return (
    articles.find(
      (a) =>
        a.slug === decoded ||
        a.id === decoded ||
        slugifyArticleTitle(a.title) === decoded
    ) || null
  );
}

export async function saveArticles(articles: InfoArticle[]): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key: ARTICLES_SETTING_KEY },
    update: { value: JSON.stringify(articles) },
    create: {
      key: ARTICLES_SETTING_KEY,
      value: JSON.stringify(articles),
    },
  });
}

