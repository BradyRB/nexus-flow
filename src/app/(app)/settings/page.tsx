import { SettingsForm } from "@/components/forms/settings-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/server/auth";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage the basic profile details used across your NexusFlow workspace.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            This information appears in task ownership and workspace controls.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm name={user.name} />
          <div className="mt-6 rounded-md border border-border bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Account email</p>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
