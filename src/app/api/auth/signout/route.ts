import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { db } from "@/db/client";
import { adminSessions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(adminSessions).where(eq(adminSessions.sessionToken, token));
    cookieStore.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  }
  return NextResponse.json({ ok: true });
}

