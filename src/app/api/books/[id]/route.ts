import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { books } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = params;
  const body = (await req.json()) as { title?: string; wordsCount?: number; coverUrl?: string | null; bookId?: string; tags?: string[] | string };
  const update: any = {};
  if (typeof body.title === "string") update.title = body.title;
  if (typeof body.wordsCount === "number") update.wordsCount = body.wordsCount;
  if (typeof body.coverUrl === "string" || body.coverUrl === null) update.coverUrl = body.coverUrl;
  if (typeof body.bookId === "string") update.bookId = body.bookId;
  if (Array.isArray(body.tags)) update.tags = body.tags;
  if (typeof body.tags === "string") update.tags = body.tags.split(",").map((s) => s.trim()).filter(Boolean);
  update.updatedAt = sql`now()`;
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "无更新内容" }, { status: 400 });
  try {
    await db.update(books).set(update).where(eq(books.id, id));
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: "更新失败" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "未登录" }, { status: 401 });
  const { id } = params;
  try {
    await db.delete(books).where(eq(books.id, id));
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: "删除失败" }, { status: 400 });
  }
}
