"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

type Item = { id: string; title: string; wordsCount: number; coverUrl: string | null; bookId: string; tags: string[] | null; createdAt: string };

export default function BooksClient({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [openCreate, setOpenCreate] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Item | null>(null);
  const { show } = useToast();

  const refresh = async () => {
    const res = await fetch("/api/books");
    const data = await res.json();
    setItems(data.items as Item[]);
  };

  const createBook = async (payload: { title: string; wordsCount: number; coverUrl: string; bookId: string; tags: string }) => {
    setError(null);
    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "创建失败");
    await refresh();
    show({ type: "success", message: "创建成功" });
  };

  const updateBook = async (id: string, patch: Partial<Item> & { tagsText?: string }) => {
    setError(null);
    const payload: any = { ...patch };
    if (typeof patch.tagsText === "string") payload.tags = patch.tagsText;
    const res = await fetch(`/api/books/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "更新失败");
    await refresh();
    show({ type: "success", message: "保存成功" });
  };

  const deleteBook = async (id: string) => {
    setError(null);
    const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "删除失败");
    await refresh();
    show({ type: "success", message: "删除成功" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">单词书管理</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">管理单词书，关联 words 的 bookId。</p>
        </div>
        <Button onClick={() => setOpenCreate(true)}>新建单词书</Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-2 pr-3">封面</th>
              <th className="py-2 pr-3">标题</th>
              <th className="py-2 pr-3">单词数</th>
              <th className="py-2 pr-3">bookId</th>
              <th className="py-2 pr-3">标签</th>
              <th className="py-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-zinc-100 dark:border-zinc-900/40">
                <td className="py-2 pr-3">
                  {it.coverUrl ? <img src={it.coverUrl} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-zinc-100 dark:bg-zinc-800" />}
                </td>
                <td className="py-2 pr-3">{it.title}</td>
                <td className="py-2 pr-3">{it.wordsCount}</td>
                <td className="py-2 pr-3 text-zinc-600">{it.bookId}</td>
                <td className="py-2 pr-3">{(it.tags ?? []).join(", ")}</td>
                <td className="py-2">
                  <div className="flex items-center gap-3">
                    <button className="text-blue-600 hover:underline" onClick={() => setEditing(it)}>编辑</button>
                    <button className="text-red-600 hover:underline" onClick={() => setConfirmDelete(it)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openCreate && (
        <Modal title="新建单词书" onClose={() => setOpenCreate(false)}>
          <CreateForm
            onSubmit={async (payload) => {
              try {
                await createBook(payload);
                setOpenCreate(false);
              } catch (e: any) {
                setError(e.message);
              }
            }}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="编辑单词书" onClose={() => setEditing(null)}>
          <EditForm
            item={editing}
            onSubmit={async (patch) => {
              try {
                await updateBook(editing.id, patch);
                setEditing(null);
              } catch (e: any) {
                setError(e.message);
              }
            }}
          />
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="确认删除" onClose={() => setConfirmDelete(null)}>
          <div className="space-y-4">
            <p>确定要删除“{confirmDelete.title}”吗？此操作不可恢复。</p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirmDelete(null)}>取消</Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  try {
                    await deleteBook(confirmDelete.id);
                    setConfirmDelete(null);
                  } catch (e: any) {
                    setError(e.message);
                  }
                }}
              >删除</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-medium">{title}</h3>
          <button onClick={onClose} className="text-sm text-zinc-500 hover:text-zinc-700">关闭</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CreateForm({ onSubmit }: { onSubmit: (payload: { title: string; wordsCount: number; coverUrl: string; bookId: string; tags: string }) => void | Promise<void> }) {
  const [title, setTitle] = useState("");
  const [wordsCount, setWordsCount] = useState(0);
  const [coverUrl, setCoverUrl] = useState("");
  const [bookId, setBookId] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSubmit({ title, wordsCount: Number(wordsCount), coverUrl, bookId, tags });
        setLoading(false);
      }}
      className="space-y-3"
    >
      <div>
        <Label>标题</Label>
        <Input className="mt-2" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <Label>单词数量</Label>
        <Input className="mt-2" type="number" min={0} required value={wordsCount} onChange={(e) => setWordsCount(Number(e.target.value))} />
      </div>
      <div>
        <Label>封面 URL</Label>
        <Input className="mt-2" placeholder="https://..." value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} />
      </div>
      <div>
        <Label>bookId</Label>
        <Input className="mt-2" required value={bookId} onChange={(e) => setBookId(e.target.value)} />
      </div>
      <div>
        <Label>标签（逗号分隔）</Label>
        <Input className="mt-2" placeholder="tag1, tag2" value={tags} onChange={(e) => setTags(e.target.value)} />
      </div>
      <Button type="submit" disabled={loading} className="w-full">{loading ? "创建中..." : "创建"}</Button>
    </form>
  );
}

function EditForm({ item, onSubmit }: { item: Item; onSubmit: (patch: Partial<Item> & { tagsText?: string }) => void | Promise<void> }) {
  const [title, setTitle] = useState(item.title);
  const [wordsCount, setWordsCount] = useState(item.wordsCount);
  const [coverUrl, setCoverUrl] = useState(item.coverUrl ?? "");
  const [bookId, setBookId] = useState(item.bookId);
  const [tagsText, setTagsText] = useState((item.tags ?? []).join(", "));
  const [loading, setLoading] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSubmit({ title, wordsCount, coverUrl: coverUrl || null, bookId, tagsText });
        setLoading(false);
      }}
      className="space-y-3"
    >
      <div>
        <Label>标题</Label>
        <Input className="mt-2" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <Label>单词数量</Label>
        <Input className="mt-2" type="number" min={0} required value={wordsCount} onChange={(e) => setWordsCount(Number(e.target.value))} />
      </div>
      <div>
        <Label>封面 URL</Label>
        <Input className="mt-2" placeholder="https://..." value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} />
      </div>
      <div>
        <Label>bookId</Label>
        <Input className="mt-2" required value={bookId} onChange={(e) => setBookId(e.target.value)} />
      </div>
      <div>
        <Label>标签（逗号分隔）</Label>
        <Input className="mt-2" placeholder="tag1, tag2" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
      </div>
      <Button type="submit" disabled={loading} className="w-full">{loading ? "保存中..." : "保存"}</Button>
    </form>
  );
}
