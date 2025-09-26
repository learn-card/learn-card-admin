import { redirect } from "next/navigation";
import { hasAnyAdmin } from "@/lib/first-run";
import { getCurrentUser } from "@/lib/auth";
import SignInForm from "./sign-in-form";

export default async function SignInPage() {
  const exists = await hasAnyAdmin();
  if (!exists) redirect("/signup");
  const user = await getCurrentUser();
  if (user) redirect("/books");
  return <SignInForm />;
}
