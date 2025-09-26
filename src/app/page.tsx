import { redirect } from "next/navigation";
import { hasAnyAdmin } from "@/lib/first-run";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const exists = await hasAnyAdmin();
  if (!exists) {
    redirect("/signup");
  }
  const user = await getCurrentUser();
  if (user) redirect("/books");
  redirect("/signin");
}
