import { cookies } from "next/headers";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/db/client";
import { adminSessions, adminUsers } from "@/db/schema";

export const SESSION_COOKIE = "lc_admin_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7天

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const now = new Date();
  const [session] = await db
    .select({
      id: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      role: adminUsers.role,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(and(eq(adminSessions.sessionToken, token), gt(adminSessions.expiresAt, now)))
    .limit(1);
  return session ?? null;
}

export async function isSystemAdmin() {
  const user = await getCurrentUser();
  return user?.role === "system";
}

