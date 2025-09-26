import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { count } from "drizzle-orm";

// 安全检查是否已存在管理员；当数据库或表未初始化时返回 false
export async function hasAnyAdmin(): Promise<boolean> {
  try {
    const [{ value }] = await db.select({ value: count() }).from(adminUsers);
    return Number(value) > 0;
  } catch {
    // 表未创建或数据库不可用时，视为无管理员，以便进入初始化注册流程
    return false;
  }
}

