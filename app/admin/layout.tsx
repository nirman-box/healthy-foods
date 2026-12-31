import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canOpenAdmin } from "@/lib/admin-access";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!canOpenAdmin(session.role)) redirect("/refused");
  return children;
}
