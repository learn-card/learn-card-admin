import { redirect } from "next/navigation";
import { hasAnyAdmin } from "@/lib/first-run";
import SignUpForm from "./sign-up-form";

export default async function SignUpPage() {
  const exists = await hasAnyAdmin();
  if (exists) redirect("/signin");
  return <SignUpForm />;
}
