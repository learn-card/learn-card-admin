import { redirect } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  return (
    <div className="min-h-screen grid grid-cols-[16rem_1fr]">
      <Sidebar email={user.email} role={user.role} />
      <main className="p-6">{children}</main>
    </div>
  );
}
