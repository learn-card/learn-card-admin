import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers, adminSessions } from "@/db/schema";
import { eq, count } from "drizzle-orm";
import { hashPassword } from "@/lib/crypto";
import { SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/auth";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function POST(req: Request) {
  const { name, email, password } = (await req.json()) as { name?: string; email?: string; password?: string };
  if (!name || !email || !password) {
    return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
  }

  // 只有在没有任何管理员时才允许注册首个系统管理员
  const [{ value: total }] = await db.select({ value: count() }).from(adminUsers);
  if (Number(total) > 0) {
    return NextResponse.json({ error: "已经存在管理员，无法再次注册" }, { status: 403 });
  }

  // 创建系统管理员
  const [user] = await db
    .insert(adminUsers)
    .values({ name, email, passwordHash: hashPassword(password), role: "system" })
    .returning();

  // 创建会话，并设置cookie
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
  return NextResponse.json({ ok: true });
}

