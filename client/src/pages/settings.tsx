import { EmptyState } from "@/components/empty-state";
import { Settings as SettingsIcon } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your preferences and account</p>
      </div>

      <EmptyState
        icon={SettingsIcon}
        title="Settings coming soon"
        description="Configure your notifications, reminders, and account preferences"
      />
    </div>
  );
}
