import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { getCurrentUser, isSystemAdmin } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/crypto";

export async function GET() {
  if (!(await isSystemAdmin())) return NextResponse.json({ error: "无权限" }, { status: 403 });
  const items = await db
    .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, role: adminUsers.role, isActive: adminUsers.isActive, createdAt: adminUsers.createdAt })
    .from(adminUsers)
    .orderBy(adminUsers.createdAt);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me || me.role !== "system") return NextResponse.json({ error: "无权限" }, { status: 403 });
  const { name, email, password, role } = (await req.json()) as { name?: string; email?: string; password?: string; role?: "system" | "admin" };
  if (!name || !email || !password || !role) return NextResponse.json({ error: "缺少必要字段" }, { status: 400 });
  try {
    const [created] = await db
      .insert(adminUsers)
      .values({ name, email, passwordHash: hashPassword(password), role })
      .returning({ id: adminUsers.id });
    return NextResponse.json({ ok: true, id: created.id });
  } catch (e: any) {
    // 粗略处理唯一键冲突
    return NextResponse.json({ error: "邮箱已存在或创建失败" }, { status: 400 });
  }
}

