import { requireRole } from "@/lib/role-guard";

export default async function KitchenLayout({ children }: { children: React.ReactNode }) {
  await requireRole("kitchen");
  return children;
}
