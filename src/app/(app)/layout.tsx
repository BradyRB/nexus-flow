import { AppShell } from "@/components/app/app-shell";
import { requireUser } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <AppShell
      user={{
        name: user.name ?? null,
        email: user.email ?? null,
      }}
    >
      {children}
    </AppShell>
  );
}
