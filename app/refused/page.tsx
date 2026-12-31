import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";

export default function RefusedPage() {
  return (
    <AppShell title="Not available">
      <Card>
        <p className="text-lg font-semibold">
          You cannot do that on this order. Use the action for your role.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          This screen is only for the role that owns it.
        </p>
      </Card>
    </AppShell>
  );
}
