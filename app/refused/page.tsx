import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";

export default function RefusedPage() {
  return (
    <AppShell title="Admin only">
      <Card>
        <p className="text-lg font-semibold">Admin is only for admin accounts.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          This screen is closed to subscribers, kitchen, and delivery. Use the screen for your role.
        </p>
      </Card>
    </AppShell>
  );
}
