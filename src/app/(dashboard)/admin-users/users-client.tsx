"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Item = { id: string; name: string; email: string; role: "system" | "admin"; isActive: boolean; createdAt: string };

export default function AdminUsersClient({ initialItems }: { initialItems: Item[] }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "admin" as "system" | "admin" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "创建失败");
      // 重新拉取列表（简单起见）
      const res2 = await fetch("/api/admin-users");
      const data2 = await res2.json();
      setItems(data2.items as Item[]);
      setForm({ name: "", email: "", password: "", role: "admin" });
    } catch (e: any) {
      setError(e.message || "创建失败");
    } finally {
      setBusy(false);
    }
  };

  const updateUser = async (id: string, patch: Partial<Item> & { password?: string }) => {
    setError(null);
    const res = await fetch(`/api/admin-users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.error || "更新失败");
      return;
    }
    // 更新本地
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } as Item : it)));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">管理员管理</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">系统管理员可创建/编辑管理员。</p>
      </div>

      <form onSubmit={createUser} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div>
          <Label>姓名</Label>
          <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        </div>
        <div>
          <Label>邮箱</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
        </div>
        <div>
          <Label>密码</Label>
          <Input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required />
        </div>
        <div>
          <Label>角色</Label>
          <select
            className="mt-2 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as any }))}
          >
            <option value="admin">普通管理员</option>
            <option value="system">系统管理员</option>
          </select>
        </div>
        <div>
          <Button type="submit" disabled={busy} className="w-full">{busy ? "创建中..." : "新建管理员"}</Button>
        </div>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-2 pr-3">姓名</th>
              <th className="py-2 pr-3">邮箱</th>
              <th className="py-2 pr-3">角色</th>
              <th className="py-2 pr-3">状态</th>
              <th className="py-2">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-zinc-100 dark:border-zinc-900/40">
                <td className="py-2 pr-3">
                  <input
                    className="w-full bg-transparent outline-none"
                    defaultValue={it.name}
                    onBlur={(e) => e.target.value !== it.name && updateUser(it.id, { name: e.target.value })}
                  />
                </td>
                <td className="py-2 pr-3 text-zinc-600">{it.email}</td>
                <td className="py-2 pr-3">
                  <select
                    className="bg-transparent"
                    defaultValue={it.role}
                    onChange={(e) => updateUser(it.id, { role: e.target.value as any })}
                  >
                    <option value="admin">普通管理员</option>
                    <option value="system">系统管理员</option>
                  </select>
                </td>
                <td className="py-2 pr-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={it.isActive}
                      onChange={(e) => updateUser(it.id, { isActive: e.target.checked })}
                    />
                    <span>{it.isActive ? "启用" : "禁用"}</span>
                  </label>
                </td>
                <td className="py-2">
                  <button
                    className="text-blue-600 hover:underline"
                    onClick={() => {
                      const pwd = prompt("设置新密码：");
                      if (pwd) updateUser(it.id, { password: pwd });
                    }}
                  >重置密码</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

