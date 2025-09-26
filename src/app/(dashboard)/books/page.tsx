import { db } from "@/db/client";
import { books } from "@/db/schema";
import { desc } from "drizzle-orm";
import BooksClient from "./books-client";

export default async function BooksPage() {
  let items: any[] = [];
  try {
    items = await db
      .select({ id: books.id, title: books.title, wordsCount: books.wordsCount, coverUrl: books.coverUrl, bookId: books.bookId, tags: books.tags, createdAt: books.createdAt })
      .from(books)
      .orderBy(desc(books.createdAt));
  } catch {
    // 表未创建时，以空列表渲染，避免阻断页面
    items = [];
  }
  return <BooksClient initialItems={items as any} />;
}
