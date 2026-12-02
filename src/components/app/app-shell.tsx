import Link from "next/link";
import {
  LogOut,
  Search,
  Sparkles,
} from "lucide-react";

import { AppNav, type NavItem } from "@/components/app/app-nav";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/server/actions";
import { initials } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/tasks", label: "Tasks", icon: "tasks" },
  { href: "/teams", label: "Teams", icon: "teams" },
  { href: "/settings", label: "Settings", icon: "settings" },
] satisfies NavItem[];

export function AppShell({
  user,
  children,
}: {
  user: { name?: string | null; email?: string | null };
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-border bg-white lg:block">
        <div className="flex h-full flex-col">
          <Link href="/dashboard" className="flex h-16 items-center gap-2 px-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold text-slate-950">NexusFlow</span>
          </Link>
          <div className="px-4 py-2">
            <div className="rounded-lg border border-border bg-slate-50 px-3 py-2">
              <p className="text-xs font-medium uppercase tracking-[0.04em] text-slate-500">
                Workspace
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-900">
                Personal & teams
              </p>
            </div>
          </div>
          <AppNav items={navItems} />
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-border bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-semibold">NexusFlow</span>
            </Link>
            <form action="/search" className="hidden max-w-md flex-1 items-center gap-2 rounded-md border border-border bg-slate-50 px-3 sm:flex">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                aria-label="Search"
                name="q"
                type="search"
                maxLength={120}
                placeholder="Search projects and tasks"
                className="h-9 w-full border-0 bg-transparent px-0 text-sm shadow-none outline-none placeholder:text-slate-400"
              />
            </form>
            <div className="ml-auto flex items-center gap-3">
              <Button asChild variant="ghost" size="icon" className="sm:hidden">
                <Link href="/search" aria-label="Search"><Search className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/tasks/new">New task</Link>
              </Button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-slate-100 text-xs font-semibold text-slate-600">
                {initials(user.name, user.email)}
              </div>
              <form action={logoutAction}>
                <Button variant="ghost" size="icon" aria-label="Log out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
          <AppNav items={navItems} mobile />
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
