import { requireRole } from "@/lib/role-guard";

export default async function DeliveryLayout({ children }: { children: React.ReactNode }) {
  await requireRole("delivery");
  return children;
}
