import { SettingsForm } from "@/components/forms/settings-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/server/auth";
import { prisma } from "@/lib/prisma";
import { linkGoogleAccountAction } from "@/server/actions";
import { Button } from "@/components/ui/button";

export default async function SettingsPage() {
  const user = await requireUser();
  const [profile, googleAccount] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { name: true, email: true } }),
    prisma.account.findFirst({ where: { userId: user.id, provider: "google" }, select: { id: true } }),
  ]);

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
          <SettingsForm name={profile.name} />
          <div className="mt-6 rounded-md border border-border bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Account email</p>
            <p className="mt-1 text-sm text-slate-500">{profile.email}</p>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Google account</CardTitle></CardHeader>
        <CardContent>
          {googleAccount ? <p className="text-sm text-emerald-700">Google account connected.</p> : (
            <form action={linkGoogleAccountAction}>
              <p className="mb-3 text-sm text-slate-500">Connect Google to use it to sign in to this account.</p>
              <Button type="submit" variant="secondary">Connect Google</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
