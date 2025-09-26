import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function Home() {
  const cookieStore = await cookies();
  const auth = cookieStore.get("auth")?.value === "true";
  if (auth) redirect("/books");
  redirect("/signin");
}
