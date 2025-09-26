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

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const admins = getAdmins();
    const user = admins.find((a) => a.email === email && a.password === password);
    if (!user) {
      setError("邮箱或密码不正确，或账号未注册");
      return;
    }
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `auth=true; path=/; expires=${expires}`;
    document.cookie = `email=${encodeURIComponent(email)}; path=/; expires=${expires}`;
    router.replace("/books");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>管理员登录</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full">登录</Button>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              还没有账号？<a href="/signup" className="underline">去注册</a>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

