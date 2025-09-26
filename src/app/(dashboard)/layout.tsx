import { redirect } from "next/navigation";
import Sidebar from "@/components/sidebar";
import { getCurrentUser } from "@/lib/auth";
import { ToastProvider } from "@/components/ui/toast";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  return (
    <ToastProvider>
      <div className="min-h-screen grid grid-cols-[16rem_1fr]">
        <Sidebar email={user.email} role={user.role} />
        <main className="p-6">{children}</main>
      </div>
    </ToastProvider>
  );
}
