import type { Metadata } from "next";
import { AccountForms } from "@/components/account-forms";
import { pageUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

export default async function Account() {
  const user = await pageUser("/account");
  return (
    <main className="narrow page">
      <h1>Your account</h1>
      <p className="soft" style={{ marginTop: 8 }}>{user.email}</p>
      <AccountForms name={user.name} admin={user.role === "admin"} />
    </main>
  );
}
