import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { homeForRole } from "@/lib/home";

export async function requireRole(role: string): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== role) redirect(homeForRole(session.role));
}
