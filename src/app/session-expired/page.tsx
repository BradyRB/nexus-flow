import { Button } from "@/components/ui/button";
import { logoutAction } from "@/server/actions";

export default function SessionExpiredPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-950">Session expired</h1>
        <p className="mt-3 text-sm text-slate-600">This session is no longer linked to an active account. Sign out and sign in again to continue.</p>
        <form action={logoutAction} className="mt-5"><Button type="submit">Sign out and continue</Button></form>
      </div>
    </main>
  );
}
