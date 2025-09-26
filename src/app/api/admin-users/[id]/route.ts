import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/crypto";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const me = await getCurrentUser();
  if (!me || me.role !== "system") return NextResponse.json({ error: "无权限" }, { status: 403 });
  const { id } = params;
  const body = (await req.json()) as { name?: string; role?: "system" | "admin"; password?: string; isActive?: boolean };
  const update: any = {};
  if (typeof body.name === "string") update.name = body.name;
  // 不允许修改自己的角色与状态
  if (me.id !== id) {
    if (body.role === "system" || body.role === "admin") update.role = body.role;
    if (typeof body.isActive === "boolean") update.isActive = body.isActive;
  }
  if (typeof body.password === "string" && body.password.length > 0) update.passwordHash = hashPassword(body.password);
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "无更新内容" }, { status: 400 });
  await db.update(adminUsers).set(update).where(eq(adminUsers.id, id));
  return NextResponse.json({ ok: true });
}
