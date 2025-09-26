"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

type Item = { id: string; name: string; email: string; role: "system" | "admin"; isActive: boolean; createdAt: string };

export default function AdminUsersClient({ initialItems, meId }: { initialItems: Item[]; meId: string }) {
  const [items, setItems] = useState<Item[]>(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState<null | Item>(null);
  const { show } = useToast();

  const refresh = async () => {
    const res = await fetch("/api/admin-users");
    const data = await res.json();
    setItems(data.items as Item[]);
  };

  const createUser = async (payload: { name: string; email: string; password: string; role: "system" | "admin" }) => {
    setError(null);
    const res = await fetch("/api/admin-users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "创建失败");
    await refresh();
    show({ type: "success", message: "创建成功" });
  };

  const updateUser = async (id: string, patch: Partial<Item> & { password?: string }) => {
    setError(null);
    const res = await fetch(`/api/admin-users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "更新失败");
    await refresh();
    show({ type: "success", message: "保存成功" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">管理员管理</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">系统管理员可创建/编辑管理员。</p>
        </div>
        <Button onClick={() => setOpenCreate(true)}>新建管理员</Button>
      </div>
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
                <td className="py-2 pr-3">{it.name}</td>
                <td className="py-2 pr-3 text-zinc-600">{it.email}</td>
                <td className="py-2 pr-3">{it.role === "system" ? "系统管理员" : "普通管理员"}</td>
                <td className="py-2 pr-3">{it.isActive ? "启用" : "禁用"}</td>
                <td className="py-2">
                  <button className="text-blue-600 hover:underline" onClick={() => setOpenEdit(it)}>编辑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openCreate && (
        <Modal title="新建管理员" onClose={() => setOpenCreate(false)}>
          <CreateForm
            onSubmit={async (payload) => {
              try {
                await createUser(payload);
                setOpenCreate(false);
              } catch (e: any) {
                setError(e.message);
              }
            }}
          />
        </Modal>
      )}

      {openEdit && (
        <Modal title="编辑管理员" onClose={() => setOpenEdit(null)}>
          <EditForm
            meId={meId}
            item={openEdit}
            onSubmit={async (patch) => {
              try {
                await updateUser(openEdit.id, patch);
                setOpenEdit(null);
              } catch (e: any) {
                setError(e.message);
              }
            }}
          />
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

function CreateForm({ onSubmit }: { onSubmit: (payload: { name: string; email: string; password: string; role: "system" | "admin" }) => void | Promise<void> }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"system" | "admin">("admin");
  const [loading, setLoading] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        await onSubmit({ name, email, password, role });
        setLoading(false);
      }}
      className="space-y-3"
    >
      <div>
        <Label>姓名</Label>
        <Input className="mt-2" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <Label>邮箱</Label>
        <Input className="mt-2" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <Label>密码</Label>
        <Input className="mt-2" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div>
        <Label>角色</Label>
        <select className="mt-2 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm" value={role} onChange={(e) => setRole(e.target.value as any)}>
          <option value="admin">普通管理员</option>
          <option value="system">系统管理员</option>
        </select>
      </div>
      <Button type="submit" disabled={loading} className="w-full">{loading ? "创建中..." : "创建"}</Button>
    </form>
  );
}

function EditForm({ item, meId, onSubmit }: { item: Item; meId: string; onSubmit: (patch: Partial<Item> & { password?: string }) => void | Promise<void> }) {
  const [name, setName] = useState(item.name);
  const [role, setRole] = useState<Item["role"]>(item.role);
  const [isActive, setIsActive] = useState(item.isActive);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const isSelf = item.id === meId;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        const patch: any = { name };
        if (!isSelf) {
          patch.role = role;
          patch.isActive = isActive;
        }
        if (password) patch.password = password;
        await onSubmit(patch);
        setLoading(false);
      }}
      className="space-y-3"
    >
      <div>
        <Label>姓名</Label>
        <Input className="mt-2" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <Label>邮箱</Label>
        <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{item.email}</div>
      </div>
      <div>
        <Label>角色</Label>
        <select
          disabled={isSelf}
          className="mt-2 w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm disabled:opacity-50"
          value={role}
          onChange={(e) => setRole(e.target.value as any)}
        >
          <option value="admin">普通管理员</option>
          <option value="system">系统管理员</option>
        </select>
        {isSelf && <p className="mt-1 text-xs text-zinc-500">不能修改自己的角色</p>}
      </div>
      <div>
        <Label>状态</Label>
        <label className="mt-2 inline-flex items-center gap-2">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} disabled={isSelf} />
          <span>{isActive ? "启用" : "禁用"}</span>
        </label>
        {isSelf && <p className="mt-1 text-xs text-zinc-500">不能修改自己的状态</p>}
      </div>
      <div>
        <Label>重置密码</Label>
        <Input className="mt-2" type="password" placeholder="不修改可留空" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <Button type="submit" disabled={loading} className="w-full">{loading ? "保存中..." : "保存"}</Button>
    </form>
  );
}
