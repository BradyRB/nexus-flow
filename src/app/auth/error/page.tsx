import Link from "next/link";
import { auth } from "@/auth";

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }, session] = await Promise.all([searchParams, auth()]);
  const message = error === "OAuthAccountNotLinked"
    ? "An account already exists with this email. Sign in using your original method, then connect Google from Settings."
    : error === "AccessDenied"
      ? "Sign-in was denied. Use a Google account with a verified email and try again."
      : "Sign-in could not be completed. Please try again or use your email and password.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-950">Unable to sign in</h1>
        <p className="mt-3 text-sm text-slate-600" role="alert">{message}</p>
        <Link className="mt-5 inline-block text-sm font-medium text-blue-600 hover:underline" href={session?.user ? "/settings" : "/login"}>
          {session?.user ? "Return to settings" : "Return to login"}
        </Link>
      </div>
    </main>
  );
}
