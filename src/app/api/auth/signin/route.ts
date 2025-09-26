import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers, adminSessions } from "@/db/schema";
import { eq, and, count } from "drizzle-orm";
import { verifyPassword } from "@/lib/crypto";
import { SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/auth";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function POST(req: Request) {
  const { email, password } = (await req.json()) as { email?: string; password?: string };
  if (!email || !password) {
    return NextResponse.json({ error: "缺少邮箱或密码" }, { status: 400 });
  }

  // 如果没有任何管理员，提示需要先注册
  const [{ value: total }] = await db.select({ value: count() }).from(adminUsers);
  if (Number(total) === 0) {
    return NextResponse.json({ error: "系统尚未初始化，请先注册系统管理员" }, { status: 400 });
  }

  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  if (!user || !user.isActive) {
    return NextResponse.json({ error: "账号不存在或已禁用" }, { status: 401 });
  }
  if (!verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "邮箱或密码不正确" }, { status: 401 });
  }

  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(adminSessions).values({ userId: user.id, sessionToken: token, expiresAt });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return NextResponse.json({ ok: true, role: user.role, email: user.email });
}

