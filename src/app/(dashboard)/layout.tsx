import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Sidebar from "@/components/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const auth = cookieStore.get("auth")?.value === "true";
  const email = cookieStore.get("email")?.value ?? "";
  if (!auth) redirect("/signin");

  return (
    <div className="min-h-screen grid grid-cols-[16rem_1fr]">
      <Sidebar email={email} />
      <main className="p-6">{children}</main>
    </div>
  );
}
