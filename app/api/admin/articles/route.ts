import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSessionUser } from "@/lib/actions/session";
import {
  getArticles,
  saveArticles,
  slugifyArticleTitle,
  InfoArticle,
} from "@/lib/services/articlesService";

async function isAuthorizedAdmin() {
  const jwtSession = await getSession();
  if (jwtSession) return true;

  const user = await getSessionUser();
  if (user && user.role === "ADMIN") return true;

  return false;
}

export async function GET() {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
  }

  try {
    const articles = await getArticles(false);
    return NextResponse.json({ success: true, articles });
  } catch (error) {
    console.error("Admin articles GET error:", error);
    return NextResponse.json(
      { error: "Yazılar yüklenirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, category, summary, content, image, isPublished } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Lütfen yazı başlığını ve içeriğini doldurunuz." },
        { status: 400 }
      );
    }

    const articles = await getArticles(false);
    let baseSlug = slugifyArticleTitle(title.trim());
    if (!baseSlug) baseSlug = `yazi-${Date.now()}`;

    let finalSlug = baseSlug;
    let counter = 2;
    while (articles.some((a) => a.slug === finalSlug)) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const now = new Date().toISOString();
    const newArticle: InfoArticle = {
      id: `art-${Date.now()}`,
      title: title.trim(),
      slug: finalSlug,
      category: category?.trim() || "Bilgilendirme & Rehber",
      summary:
        summary?.trim() ||
        content
          .replace(/<[^>]*>?/gm, "")
          .trim()
          .slice(0, 180) + "...",
      content: content.trim(),
      image: image?.trim() || "/images/categories/sezlong.jpg",
      isPublished: isPublished !== false,
      createdAt: now,
      updatedAt: now,
    };

    const updatedList = [newArticle, ...articles];
    await saveArticles(updatedList);

    return NextResponse.json({
      success: true,
      article: newArticle,
      articles: updatedList,
    });
  } catch (error) {
    console.error("Admin articles POST error:", error);
    return NextResponse.json(
      { error: "Yazı kaydedilirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, title, category, summary, content, image, isPublished } = body;

    if (!id || !title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "Lütfen başlık ve içerik alanlarını doldurunuz." },
        { status: 400 }
      );
    }

    const articles = await getArticles(false);
    const idx = articles.findIndex((a) => a.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Yazı bulunamadı." }, { status: 404 });
    }

    let baseSlug = slugifyArticleTitle(title.trim());
    if (!baseSlug) baseSlug = articles[idx].slug;

    let finalSlug = baseSlug;
    let counter = 2;
    while (articles.some((a) => a.id !== id && a.slug === finalSlug)) {
      finalSlug = `${baseSlug}-${counter}`;
      counter++;
    }

    const updatedArticle: InfoArticle = {
      ...articles[idx],
      title: title.trim(),
      slug: finalSlug,
      category: category?.trim() || "Bilgilendirme & Rehber",
      summary:
        summary?.trim() ||
        content
          .replace(/<[^>]*>?/gm, "")
          .trim()
          .slice(0, 180) + "...",
      content: content.trim(),
      image: image?.trim() || articles[idx].image || "/images/categories/sezlong.jpg",
      isPublished: isPublished !== false,
      updatedAt: new Date().toISOString(),
    };

    articles[idx] = updatedArticle;
    await saveArticles(articles);

    return NextResponse.json({
      success: true,
      article: updatedArticle,
      articles,
    });
  } catch (error) {
    console.error("Admin articles PUT error:", error);
    return NextResponse.json(
      { error: "Yazı güncellenirken hata oluştu." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID gereklidir." }, { status: 400 });
    }

    const articles = await getArticles(false);
    const filtered = articles.filter((a) => a.id !== id);
    await saveArticles(filtered);

    return NextResponse.json({
      success: true,
      articles: filtered,
    });
  } catch (error) {
    console.error("Admin articles DELETE error:", error);
    return NextResponse.json(
      { error: "Yazı silinirken hata oluştu." },
      { status: 500 }
    );
  }
}

