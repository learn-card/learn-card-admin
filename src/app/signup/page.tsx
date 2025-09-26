"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Admin = { name: string; email: string; password: string };

function getAdmins(): Admin[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("admins");
    return raw ? (JSON.parse(raw) as Admin[]) : [];
  } catch {
    return [];
  }
}

function setAdmins(items: Admin[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("admins", JSON.stringify(items));
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("两次输入的密码不一致");
      return;
    }
    const admins = getAdmins();
    if (admins.some((a) => a.email === email)) {
      setError("该邮箱已注册");
      return;
    }
    const next = [...admins, { name, email, password }];
    setAdmins(next);
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `auth=true; path=/; expires=${expires}`;
    document.cookie = `email=${encodeURIComponent(email)}; path=/; expires=${expires}`;
    router.replace("/books");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>系统管理员注册</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">确认密码</Label>
              <Input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full">注册</Button>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              已有账号？<a href="/signin" className="underline">去登录</a>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

