import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { books } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { desc } from "drizzle-orm";

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const items = await db
    .select({ id: books.id, title: books.title, wordsCount: books.wordsCount, coverUrl: books.coverUrl, bookId: books.bookId, tags: books.tags, createdAt: books.createdAt })
    .from(books)
    .orderBy(desc(books.createdAt));
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const body = (await req.json()) as { title?: string; wordsCount?: number; coverUrl?: string | null; bookId?: string; tags?: string[] | string };
  const { title, wordsCount, coverUrl, bookId } = body;
  let { tags } = body;
  if (!title || typeof wordsCount !== "number" || !bookId) {
    return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
  }
  if (typeof tags === "string") {
    tags = tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  try {
    const [created] = await db
      .insert(books)
      .values({ title, wordsCount, coverUrl: coverUrl || null, bookId, tags: (tags as string[] | undefined) ?? null })
      .returning({ id: books.id });
    return NextResponse.json({ ok: true, id: created.id });
  } catch (e: any) {
    return NextResponse.json({ error: "创建失败，bookId 可能已存在" }, { status: 400 });
  }
}

