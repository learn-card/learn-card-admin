import { db } from "@/db/client";
import { adminUsers } from "@/db/schema";
import { getCurrentUser, isSystemAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminUsersClient from "./users-client";

export default async function AdminUsersPage() {
  const ok = await isSystemAdmin();
  if (!ok) redirect("/books");
  const me = await getCurrentUser();
  const items = await db
    .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, role: adminUsers.role, isActive: adminUsers.isActive, createdAt: adminUsers.createdAt })
    .from(adminUsers);
  return <AdminUsersClient initialItems={items} meId={me!.id} />;
}
