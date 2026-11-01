"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import RichTextEditor from "@/components/admin/RichTextEditor";

type InfoArticle = {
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
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<InfoArticle[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Ahşap Bakım Rehberi");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchArticles();
  }, []);

  async function fetchArticles() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/articles");
      const data = await res.json();
      if (data.success && Array.isArray(data.articles)) {
        setArticles(data.articles);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("Ahşap Bakım Rehberi");
    setSummary("");
    setContent("");
    setImage("");
    setIsPublished(true);
  }

  function handleSelectForEdit(article: InfoArticle) {
    setEditingId(article.id);
    setTitle(article.title);
    setCategory(article.category || "Bilgilendirme & Rehber");
    setSummary(article.summary || "");
    setContent(article.content || "");
    setImage(article.image || "");
    setIsPublished(article.isPublished !== false);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleImageUpload(file: File) {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
        setFeedback({
          type: "success",
          text: "Kapak görseli başarıyla yüklendi.",
        });
      } else {
        setFeedback({
          type: "error",
          text: data.error || "Görsel yüklenemedi.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Görsel yüklenirken hata oluştu." });
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || !content.trim()) {
      setFeedback({
        type: "error",
        text: "Lütfen yazı başlığını ve içeriğini doldurunuz.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/articles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          category,
          summary,
          content,
          image,
          isPublished,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setArticles(data.articles || []);
        setFeedback({
          type: "success",
          text: editingId
            ? "Bilgilendirme yazısı başarıyla güncellendi!"
            : "Yeni bilgilendirme yazısı başarıyla yayınlandı!",
        });
        resetForm();
      } else {
        setFeedback({
          type: "error",
          text: data.error || "İşlem başarısız oldu.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Sunucu bağlantı hatası oluştu.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Bu bilgilendirme yazısını silmek istediğinize emin misiniz?")) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/articles?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setArticles(data.articles || []);
        if (editingId === id) resetForm();
        setFeedback({
          type: "success",
          text: "Yazı başarıyla silindi.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Yazı silinirken hata oluştu.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#151921] px-4 md:px-8 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <AdminHeader
          title="Bilgilendirme Yazıları & Rehber Yönetimi"
          subtitle="Sitedeki soldaki seçenekler menüsünde yer alan bilgilendirme amaçlı rehber ve bakım yazılarını buradan yazabilir, düzenleyebilir ve yönetebilirsiniz."
        />

        {feedback && (
          <div
            className={`mb-6 rounded-2xl border p-4 text-sm font-medium flex items-center justify-between ${
              feedback.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline cursor-pointer"
            >
              Kapat
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol: Yazı Ekleme / Düzenleme Formu (7 Sütun) */}
          <div className="lg:col-span-7 rounded-2xl border border-[#c8a165]/30 bg-[#1d222c] p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-[#e5c184]">
                  {editingId
                    ? "✏️ Bilgilendirme Yazısını Düzenle"
                    : "📖 Yeni Bilgilendirme Yazısı Ekle"}
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Ahşap bakımı, ürün seçimi, kurulum ve kullanım rehberi gibi bilgilendirici içerikler oluşturun.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                >
                  + Yeni Yazıya Geç
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Yazı Başlığı *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Masif Ahşap Bahçe Mobilyalarının Bakımı Nasıl Yapılır?"
                  className="w-full rounded-xl bg-[#13171e] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#c8a165] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Konu / Kategori Etiketi
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Örn: Ahşap Bakım Rehberi"
                    className="w-full rounded-xl bg-[#13171e] border border-white/15 px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#c8a165] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Yayın Durumu
                  </label>
                  <select
                    value={isPublished ? "true" : "false"}
                    onChange={(e) => setIsPublished(e.target.value === "true")}
                    className="w-full rounded-xl bg-[#13171e] border border-white/15 px-4 py-2.5 text-xs sm:text-sm text-white focus:border-[#c8a165] outline-none"
                  >
                    <option value="true">✅ Yayında (Herkese Açık)</option>
                    <option value="false">📝 Taslak (Gizli)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Kısa Özet (Liste Görünümü İçin)
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Yazının kart görünümünde yer alacak 1-2 cümlelik kısa özeti..."
                  className="w-full rounded-xl bg-[#13171e] border border-white/15 p-3 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#c8a165] outline-none"
                />
              </div>

              {/* Kapak Görseli */}
              <div className="rounded-xl border border-white/10 bg-[#13171e] p-4 space-y-3">
                <label className="block text-xs font-semibold text-zinc-300">
                  Kapak Görseli (İsteğe Bağlı)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {image && (
                    <img
                      src={image}
                      alt="Önizleme"
                      className="h-20 w-32 rounded-lg object-cover border border-white/15 shrink-0"
                    />
                  )}
                  <div className="flex-1 space-y-2 w-full">
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f);
                      }}
                      className="block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#c8a165] file:text-black hover:file:bg-[#e5c184] cursor-pointer"
                    />
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Veya doğrudan görsel URL'si (/images/categories/sezlong.jpg)"
                      className="w-full rounded-lg bg-[#1d222c] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#c8a165] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Zengin Metin Editörü */}
              <RichTextEditor
                value={content}
                onChange={setContent}
                label="Bilgilendirme Yazısı İçeriği *"
                placeholder="Bilgilendirme yazınızı buraya detaylı olarak yazın veya Word'den kopyalayıp yapıştırın..."
              />

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full gold-gradient-btn py-3.5 px-6 text-xs sm:text-sm font-extrabold text-black shadow-xl hover:scale-[1.01] transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Kaydediliyor..."
                    : editingId
                    ? "Değişiklikleri Kaydet"
                    : "+ Bilgilendirme Yazısını Yayınla"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-white/20 px-5 py-3.5 text-xs font-bold text-zinc-300 hover:bg-white/10 transition cursor-pointer"
                  >
                    İptal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Sağ: Mevcut Yazılar Listesi (5 Sütun) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#1d222c] p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">
                  Mevcut Bilgilendirme Yazıları ({articles.length})
                </h3>
                <p className="text-xs text-zinc-400">
                  Düzenlemek veya silmek için ilgili yazıyı seçin.
                </p>
              </div>
              <Link
                href="/bilgilendirme"
                target="_blank"
                className="rounded-full border border-[#c8a165]/50 bg-[#c8a165]/10 px-3.5 py-1.5 text-xs font-bold text-[#e5c184] hover:bg-[#c8a165] hover:text-black transition"
              >
                Sayfayı Gör ↗
              </Link>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#1d222c] p-10 text-center text-zinc-400 text-sm">
                Yazılar yükleniyor...
              </div>
            ) : articles.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#1d222c] p-10 text-center text-zinc-400 text-sm">
                Henüz bilgilendirme yazısı eklenmemiş.
              </div>
            ) : (
              <div className="space-y-3">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    className={`rounded-2xl border p-5 transition space-y-3 ${
                      editingId === art.id
                        ? "border-[#c8a165] bg-[#c8a165]/10"
                        : "border-white/10 bg-[#1d222c] hover:border-[#c8a165]/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#c8a165]/15 border border-[#c8a165]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#e5c184]">
                            {art.category}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              art.isPublished
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-zinc-600/30 text-zinc-300"
                            }`}
                          >
                            {art.isPublished ? "Yayında" : "Taslak"}
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-sm leading-snug">
                          {art.title}
                        </h4>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2">
                      {art.summary}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <Link
                        href={`/bilgilendirme/${art.slug}`}
                        target="_blank"
                        className="text-[11px] font-semibold text-[#c8a165] hover:underline"
                      >
                        Yazıyı Oku ↗
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectForEdit(art)}
                          className="rounded-lg border border-[#c8a165]/40 bg-[#c8a165]/15 px-3 py-1.5 text-xs font-bold text-[#e5c184] hover:bg-[#c8a165] hover:text-black transition cursor-pointer"
                        >
                          ✏️ Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(art.id)}
                          className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500 hover:text-white transition cursor-pointer"
                        >
                          🗑️ Sil
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

