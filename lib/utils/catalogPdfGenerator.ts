export interface CatalogProductItem {
  id: number;
  name: string;
  category?: string | null;
  price: number;
  oldPrice?: number | null;
  stock: number;
  image?: string | null;
  imageUrl?: string;
  description?: string | null;
  material?: string | null;
  dimensions?: string | null;
  freeShipping?: boolean;
  shippingFee?: number;
}

export interface CatalogMeta {
  title?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactAddress?: string;
}

const PAGE_W = 1240; // A4 @ 150 DPI
const PAGE_H = 1754;

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 6000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function truncateTextToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (!text) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}...`).width > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return `${cut.trimEnd()}...`;
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  radius = 16
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, boxW, boxH, radius);
  ctx.fillStyle = "#181512";
  ctx.fill();
  ctx.clip();

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const pad = 10;
    const availW = boxW - pad * 2;
    const availH = boxH - pad * 2;
    const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const drawX = x + (boxW - drawW) / 2;
    const drawY = y + (boxH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    ctx.fillStyle = "#c8a165";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LUMERA", x + boxW / 2, y + boxH / 2 + 7);
    ctx.textAlign = "left";
  }

  ctx.restore();
  ctx.save();
  drawRoundedRect(ctx, x, y, boxW, boxH, radius);
  ctx.strokeStyle = "rgba(200, 161, 101, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function cleanDescriptionLines(rawHtml?: string | null): string[] {
  if (!rawHtml) return [];
  const text = rawHtml
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/p>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 1);
}

function wrapParagraphs(
  ctx: CanvasRenderingContext2D,
  paragraphs: string[],
  maxWidth: number,
  maxLines: number
): string[] {
  const result: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(" ");
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) {
          result.push(current);
          if (result.length >= maxLines) {
            result[result.length - 1] =
              result[result.length - 1].replace(/\.*$/, "") + "...";
            return result;
          }
        }
        current = word;
      }
    }
    if (current) {
      result.push(current);
      if (result.length >= maxLines) {
        return result;
      }
    }
  }

  return result;
}

function drawPageHeader(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  mainTitle: string,
  subtitle: string,
  pageNum: number,
  totalPages: number
) {
  // Background
  ctx.fillStyle = "#151210";
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Header Banner
  const grad = ctx.createLinearGradient(0, 0, PAGE_W, 175);
  grad.addColorStop(0, "#12100e");
  grad.addColorStop(0.5, "#211c16");
  grad.addColorStop(1, "#12100e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PAGE_W, 175);

  // Gold Accent Line
  ctx.fillStyle = "#c8a165";
  ctx.fillRect(0, 173, PAGE_W, 3);

  // Logo or Brand Name
  if (logoImg && logoImg.naturalWidth > 0) {
    const h = 86;
    const w = (logoImg.naturalWidth / logoImg.naturalHeight) * h;
    ctx.drawImage(logoImg, 60, 44, Math.min(w, 240), h);
  } else {
    ctx.fillStyle = "#c8a165";
    ctx.font = "900 42px sans-serif";
    ctx.fillText("LUMERA", 60, 95);
    ctx.fillStyle = "#e5c184";
    ctx.font = "600 14px sans-serif";
    ctx.fillText("LUXURY OUTDOOR COLLECTION", 60, 122);
  }

  // Title on right/center
  ctx.textAlign = "right";
  ctx.fillStyle = "#e5c184";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(subtitle.toUpperCase(), PAGE_W - 60, 68);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  const cleanMainTitle =
    mainTitle.length > 52 ? mainTitle.slice(0, 52) + "..." : mainTitle;
  ctx.fillText(cleanMainTitle, PAGE_W - 60, 104);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "500 14px sans-serif";
  const dateStr = new Date().toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  ctx.fillText(
    `Tarih: ${dateStr}  •  Sayfa ${pageNum} / ${totalPages}`,
    PAGE_W - 60,
    138
  );
  ctx.textAlign = "left";
}

function drawPageFooter(ctx: CanvasRenderingContext2D, meta: CatalogMeta) {
  const y = PAGE_H - 72;
  ctx.fillStyle = "#12100e";
  ctx.fillRect(0, y, PAGE_W, 72);

  ctx.fillStyle = "rgba(200, 161, 101, 0.4)";
  ctx.fillRect(0, y, PAGE_W, 1.5);

  ctx.fillStyle = "#c8a165";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("LUMERA LUXURY OUTDOOR  •  lumeratasarim.com", 60, y + 32);

  ctx.fillStyle = "#a1a1aa";
  ctx.font = "400 13px sans-serif";
  ctx.fillText(
    meta.contactAddress || "Tosya Organize Sanayi Bölgesi, Kastamonu",
    60,
    y + 54
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "#e5c184";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(
    `WhatsApp & Sipariş: ${meta.contactPhone || "0535 874 69 09"}`,
    PAGE_W - 60,
    y + 32
  );
  ctx.fillStyle = "#d4d4d8";
  ctx.font = "400 13px sans-serif";
  ctx.fillText(
    meta.contactEmail || "lumeratasarim@gmail.com",
    PAGE_W - 60,
    y + 54
  );
  ctx.textAlign = "left";
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Packs an array of JPEG data URLs into a standard multi-page A4 PDF binary.
 */
function buildPdfFromJpegDataUrls(
  pages: { dataUrl: string; width: number; height: number }[]
): Blob {
  const chunks: (Uint8Array | string)[] = [];
  let offset = 0;
  const offsets: number[] = [];
  const encoder = new TextEncoder();

  function pushStr(str: string) {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    offset += bytes.length;
  }

  function pushBytes(bytes: Uint8Array) {
    chunks.push(bytes);
    offset += bytes.length;
  }

  function startObj(id: number) {
    offsets[id] = offset;
    pushStr(`${id} 0 obj\n`);
  }

  function endObj() {
    pushStr(`endobj\n`);
  }

  pushStr(`%PDF-1.4\n%\xFF\xFF\xFF\xFF\n`);

  // Object 1: Catalog
  startObj(1);
  pushStr(`<< /Type /Catalog /Pages 2 0 R >>\n`);
  endObj();

  const pageCount = pages.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(3 + i * 3);
  }

  // Object 2: Pages
  startObj(2);
  pushStr(
    `<< /Type /Pages /Kids [${pageObjIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] /Count ${pageCount} >>\n`
  );
  endObj();

  // Each page uses 3 objects: Page (3+i*3), ContentStream (4+i*3), ImageXObject (5+i*3)
  const pdfW = 595.28;
  const pdfH = 841.89;

  for (let i = 0; i < pageCount; i++) {
    const pageObjId = 3 + i * 3;
    const contentObjId = 4 + i * 3;
    const imgObjId = 5 + i * 3;
    const page = pages[i];

    const base64Data = page.dataUrl.split(",")[1] || "";
    const jpegBytes = base64ToUint8Array(base64Data);

    // Page object
    startObj(pageObjId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im${i} ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\n`
    );
    endObj();

    // Content stream object
    const streamContent = `q ${pdfW} 0 0 ${pdfH} 0 0 cm /Im${i} Do Q\n`;
    const streamBytes = encoder.encode(streamContent);
    startObj(contentObjId);
    pushStr(`<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr(`\nendstream\n`);
    endObj();

    // Image XObject
    startObj(imgObjId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr(`\nendstream\n`);
    endObj();
  }

  const totalObjects = 2 + pageCount * 3;
  const xrefOffset = offset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr(`0000000000 65535 f \n`);
  for (let id = 1; id <= totalObjects; id++) {
    const pos = String(offsets[id] || 0).padStart(10, "0");
    pushStr(`${pos} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export async function generateAndDownloadCatalogPdf(options: {
  mode: "catalog" | "pricelist";
  products: CatalogProductItem[];
  meta?: CatalogMeta;
  filename?: string;
}): Promise<void> {
  const { mode, products, meta = {} } = options;
  const isPriceList = mode === "pricelist";

  // Preload logo and product images
  const [logoImg, ...productImgs] = await Promise.all([
    loadImageElement("/logo.png"),
    ...products.map((p) =>
      loadImageElement(p.imageUrl || p.image || "/images/no-image.jpg")
    ),
  ]);

  const itemsPerPage = isPriceList ? 4 : 2;
  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerPage));
  const renderedPages: { dataUrl: string; width: number; height: number }[] = [];

  const mainTitle = isPriceList
    ? "Ürün Özet Özellikler & Fiyat Listesi"
    : meta.title || "2027 Otel ve Plaj Dış Mekan Trendleri Kataloğu";

  const subHeading = isPriceList
    ? "LUMERA KURUMSAL FİYAT & ÖZET ÖZELLİK LİSTESİ"
    : "LUMERA ÖZEL KOLEKSİYON & AYRINTILI ÖZELLİKLER KATALOĞU";

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d")!;

    drawPageHeader(
      ctx,
      logoImg,
      mainTitle,
      subHeading,
      pageIdx + 1,
      totalPages
    );

    const startIdx = pageIdx * itemsPerPage;
    const slice = products.slice(startIdx, startIdx + itemsPerPage);

    if (isPriceList) {
      // MODE: PRICELIST (4 products per page, summary features + prices)
      const startY = 205;
      const cardH = 345;
      const gapY = 22;

      slice.forEach((prod, i) => {
        const img = productImgs[startIdx + i];
        const y = startY + i * (cardH + gapY);
        const x = 60;
        const w = PAGE_W - 120;

        // Card Box
        ctx.save();
        drawRoundedRect(ctx, x, y, w, cardH, 20);
        ctx.fillStyle = "#1e1a16";
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 161, 101, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Product Image (Left, natural aspect ratio preserved)
        drawImageContain(ctx, img, x + 20, y + 20, 300, cardH - 40, 14);

        const contentX = x + 345;
        const contentW = w - 365;

        // Category Badge & Price on Top Row
        ctx.fillStyle = "#c8a165";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(
          (prod.category || "KOLEKSİYON").toUpperCase(),
          contentX,
          y + 42
        );

        // Price Box on Top Right
        ctx.textAlign = "right";
        ctx.fillStyle = "#e5c184";
        ctx.font = "900 28px sans-serif";
        ctx.fillText(
          `₺${Number(prod.price || 0).toLocaleString("tr-TR")}`,
          x + w - 25,
          y + 48
        );
        if (prod.oldPrice && prod.oldPrice > prod.price) {
          ctx.fillStyle = "#71717a";
          ctx.font = "500 14px sans-serif";
          ctx.fillText(
            `Liste: ₺${Number(prod.oldPrice).toLocaleString("tr-TR")}`,
            x + w - 25,
            y + 70
          );
        }
        ctx.textAlign = "left";

        // Product Name
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 22px sans-serif";
        const nameLines = wrapParagraphs(
          ctx,
          [prod.name],
          contentW - 180,
          2
        );
        nameLines.forEach((line, lIdx) => {
          ctx.fillText(line, contentX, y + 74 + lIdx * 27);
        });

        const specsY = y + 74 + nameLines.length * 27 + 10;

        // Specs Pills (Materyal, Ölçüler, Kargo) — güvenli genişlik kırpma ile çakışma önlenir
        const matText = prod.material || "Masif Ahşap";
        const dimText = prod.dimensions || "Standart Lüks Ölçü";
        const shipText =
          prod.freeShipping !== false && (!prod.shippingFee || prod.shippingFee === 0)
            ? "Ücretsiz Kargo"
            : `Kargo: ₺${prod.shippingFee}`;

        ctx.fillStyle = "#26211b";
        drawRoundedRect(ctx, contentX, specsY, contentW, 44, 10);
        ctx.fill();

        ctx.fillStyle = "#e5c184";
        ctx.font = "bold 13.5px sans-serif";
        ctx.fillText("Materyal: ", contentX + 14, specsY + 27);
        const matLabelW = ctx.measureText("Materyal: ").width;
        ctx.fillStyle = "#ffffff";
        ctx.font = "500 13.5px sans-serif";
        const maxMatW = 245 - matLabelW;
        ctx.fillText(
          truncateTextToWidth(ctx, matText, Math.max(80, maxMatW)),
          contentX + 14 + matLabelW,
          specsY + 27
        );

        const dimStartX = contentX + 275;
        ctx.fillStyle = "#e5c184";
        ctx.font = "bold 13.5px sans-serif";
        ctx.fillText("Ölçü: ", dimStartX, specsY + 27);
        const dimLabelW = ctx.measureText("Ölçü: ").width;
        ctx.fillStyle = "#ffffff";
        ctx.font = "500 13.5px sans-serif";
        const maxDimW = contentW - 275 - dimLabelW - 145;
        ctx.fillText(
          truncateTextToWidth(ctx, dimText, Math.max(80, maxDimW)),
          dimStartX + dimLabelW,
          specsY + 27
        );

        ctx.textAlign = "right";
        ctx.fillStyle = "#34d399";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(shipText, x + w - 28, specsY + 27);
        ctx.textAlign = "left";

        // Summary Description Lines
        const descParas = cleanDescriptionLines(prod.description);
        ctx.fillStyle = "#d4d4d8";
        ctx.font = "400 14.5px sans-serif";
        const summaryLines = wrapParagraphs(
          ctx,
          descParas.length > 0
            ? descParas
            : [
                "Dış mekan koşullarına dayanıklı, birinci sınıf el işçiliğiyle üretilen özel tasarım LUMERA koleksiyon ürünü.",
              ],
          contentW - 10,
          4
        );

        summaryLines.forEach((line, sIdx) => {
          ctx.fillText(line, contentX, specsY + 74 + sIdx * 23);
        });
      });
    } else {
      // MODE: DETAILED PRICE-FREE CATALOG (2 products per page, detailed specs, NO prices)
      const startY = 210;
      const cardH = 695;
      const gapY = 35;

      slice.forEach((prod, i) => {
        const img = productImgs[startIdx + i];
        const y = startY + i * (cardH + gapY);
        const x = 60;
        const w = PAGE_W - 120;

        // Luxury Card Container
        ctx.save();
        drawRoundedRect(ctx, x, y, w, cardH, 24);
        ctx.fillStyle = "#1e1a16";
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 161, 101, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Large Product Image (Left side, natural aspect ratio preserved)
        drawImageContain(ctx, img, x + 26, y + 26, 430, cardH - 52, 18);

        const contentX = x + 482;
        const contentW = w - 508;

        // Collection Tag
        ctx.fillStyle = "rgba(200, 161, 101, 0.18)";
        drawRoundedRect(ctx, contentX, y + 28, 260, 32, 16);
        ctx.fill();
        ctx.fillStyle = "#e5c184";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText(
          `✦ ${(prod.category || "ÖZEL KOLEKSİYON").toUpperCase()}`,
          contentX + 14,
          y + 49
        );

        // Product Title
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 26px sans-serif";
        const titleLines = wrapParagraphs(ctx, [prod.name], contentW, 2);
        titleLines.forEach((line, tIdx) => {
          ctx.fillText(line, contentX, y + 96 + tIdx * 32);
        });

        const specsBoxY = y + 96 + titleLines.length * 32 + 12;

        // Material & Dimensions Box
        ctx.fillStyle = "#26211b";
        drawRoundedRect(ctx, contentX, specsBoxY, contentW, 82, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(200, 161, 101, 0.18)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const matValue = prod.material || "Masif Ahşap";
        const dimValue = prod.dimensions || "Standart Lüks Ölçü";
        const halfColW = Math.floor((contentW - 48) / 2);

        ctx.fillStyle = "#c8a165";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText("MATERYAL BİLGİSİ", contentX + 18, specsBoxY + 26);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15.5px sans-serif";
        ctx.fillText(
          truncateTextToWidth(ctx, matValue, halfColW),
          contentX + 18,
          specsBoxY + 52
        );

        const rightColX = contentX + 26 + halfColW;
        ctx.fillStyle = "#c8a165";
        ctx.font = "bold 12px sans-serif";
        ctx.fillText("ÜRÜN ÖLÇÜLERİ", rightColX, specsBoxY + 26);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15.5px sans-serif";
        ctx.fillText(
          truncateTextToWidth(ctx, dimValue, halfColW),
          rightColX,
          specsBoxY + 52
        );

        // Detailed Features Heading
        const descHeaderY = specsBoxY + 114;
        ctx.fillStyle = "#e5c184";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText("AYRINTILI ÜRÜN ÖZELLİKLERİ & DETAYLAR", contentX, descHeaderY);

        ctx.fillStyle = "rgba(200, 161, 101, 0.3)";
        ctx.fillRect(contentX, descHeaderY + 8, contentW, 1);

        // Detailed Description Lines (up to 13 lines)
        const rawParas = cleanDescriptionLines(prod.description);
        const defaultParas = [
          "• Dış mekan hava koşullarına, güneş ışınlarına (UV) ve neme karşı yüksek mukavemetli yapı.",
          "• Otel, plaj, havuz başı, teras ve geniş bahçe projeleri için ergonomik lüks tasarım.",
          "• Birinci sınıf malzeme kalitesi ve usta el işçiliği ile uzun ömürlü kullanım.",
          "• 2 Yıl LUMERA üretici garantisi ve Türkiye geneli özel korumalı sandık ambalajlı sevkiyat.",
        ];

        ctx.fillStyle = "#e4e4e7";
        ctx.font = "400 15px sans-serif";
        const detailLines = wrapParagraphs(
          ctx,
          rawParas.length > 0 ? rawParas : defaultParas,
          contentW - 6,
          13
        );

        detailLines.forEach((line, dIdx) => {
          ctx.fillText(line, contentX, descHeaderY + 34 + dIdx * 24);
        });
      });
    }

    drawPageFooter(ctx, meta);

    renderedPages.push({
      dataUrl: canvas.toDataURL("image/jpeg", 0.9),
      width: PAGE_W,
      height: PAGE_H,
    });
  }

  const pdfBlob = buildPdfFromJpegDataUrls(renderedPages);
  const blobUrl = URL.createObjectURL(pdfBlob);

  const defaultFilename = isPriceList
    ? "LUMERA-Urun-Ozet-Ozellikler-ve-Fiyat-Listesi.pdf"
    : "LUMERA-2027-Otel-ve-Plaj-Dis-Mekan-Trendleri-Katalogu.pdf";

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = options.filename || defaultFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
}

