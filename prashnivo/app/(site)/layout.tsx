import { Footer } from "@/components/footer";
import { Shell } from "@/components/shell";
import { currentUser } from "@/lib/auth";
import { usage } from "@/lib/limits";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const u = user && (await usage(user));
  return (
    <Shell
      user={user && u && { name: user.name, email: user.email, admin: u.unlimited, left: u.unlimited ? null : Math.max(0, u.mockLimit - u.mocksUsed), limit: u.mockLimit }}
      footer={<Footer />}
    >
      {children}
    </Shell>
  );
}
