import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Layers3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const previewTasks = [
  ["Launch workspace analytics", "In Progress", "High"],
  ["Refine task activity feed", "Review", "Medium"],
  ["Ship profile settings", "Done", "Low"],
  ["Prepare release checklist", "Todo", "Urgent"],
];

const featureCards = [
  [Layers3, "Projects", "Plan ownership, priority, due dates, and status."],
  [CheckCircle2, "Tasks", "Track work from backlog through review and done."],
  [BarChart3, "Activity", "Audit delivery events without noisy notifications."],
  [ShieldCheck, "Security", "Server-side authorization protects user data."],
] as const;

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-white">
      <header className="border-b border-border bg-white/95">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-10">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold text-slate-950">NexusFlow</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-950"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
            >
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative border-b border-border bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)]">
        <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1500px] items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[0.38fr_0.62fr] lg:px-8 xl:px-10">
          <div className="max-w-2xl py-6">
            <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
              Plan, Build, and Deliver Faster.
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Project delivery without the operational fog.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              NexusFlow gives product and engineering teams a focused operating
              system for projects, tasks, priorities, ownership, and delivery
              activity.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-blue-600 px-5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Start building <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-white px-5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                View dashboard
              </Link>
            </div>
            <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-border pt-6">
              {[
                ["5 stages", "Task flow"],
                ["4 levels", "Priority model"],
                ["100%", "Owner scoped"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-lg font-semibold text-slate-950">{value}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.04em] text-slate-500">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:-mr-24 xl:-mr-32">
            <div className="rounded-2xl border border-slate-200 bg-slate-100 p-2 shadow-2xl shadow-slate-300/60">
              <div className="grid min-h-[520px] overflow-hidden rounded-xl border border-border bg-white lg:grid-cols-[210px_1fr]">
                <aside className="hidden border-r border-border bg-white p-5 lg:block">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <span className="font-semibold text-slate-950">NexusFlow</span>
                  </div>
                  <div className="mt-6 rounded-lg border border-border bg-slate-50 px-3 py-2">
                    <p className="text-xs font-medium uppercase tracking-[0.04em] text-slate-500">
                      Workspace
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-slate-900">
                      Product delivery
                    </p>
                  </div>
                  <div className="mt-8 space-y-1 text-sm">
                    {["Dashboard", "Projects", "Tasks", "Settings"].map((item, index) => (
                      <div
                        key={item}
                        className={
                          index === 0
                            ? "rounded-md bg-blue-50 px-3 py-2 font-medium text-blue-700"
                            : "rounded-md px-3 py-2 font-medium text-slate-600"
                        }
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </aside>
                <div>
                  <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Dashboard</p>
                      <h2 className="text-lg font-semibold text-slate-950">
                        Delivery overview
                      </h2>
                    </div>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                      On track
                    </span>
                  </div>
                  <div className="grid gap-3 p-5 sm:grid-cols-3">
                    {[
                      ["Active projects", "12"],
                      ["Open tasks", "48"],
                      ["Done this week", "19"],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-border bg-white p-4">
                        <p className="text-xs text-slate-500">{label}</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-5 border-t border-border p-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="space-y-3">
                      {previewTasks.map(([task, status, priority]) => (
                        <div
                          key={task}
                          className="flex flex-col gap-3 rounded-md border border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-900">{task}</p>
                            <p className="text-xs text-slate-500">NexusFlow platform</p>
                          </div>
                          <div className="flex gap-2">
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs text-blue-700">
                              {status}
                            </span>
                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs text-amber-700">
                              {priority}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg border border-border bg-slate-50 p-4">
                      <p className="text-sm font-semibold text-slate-950">Task summary</p>
                      <div className="mt-4 space-y-3">
                        {[
                          ["Backlog", "18%", "bg-slate-400"],
                          ["In Progress", "42%", "bg-blue-600"],
                          ["Review", "24%", "bg-amber-500"],
                          ["Done", "68%", "bg-emerald-600"],
                        ].map(([label, width, color]) => (
                          <div key={label}>
                            <div className="flex justify-between text-xs text-slate-500">
                              <span>{label}</span>
                              <span>{width}</span>
                            </div>
                            <div className="mt-1 h-2 rounded-full bg-white">
                              <div
                                className={`h-2 rounded-full ${color}`}
                                style={{ width }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-12">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="grid gap-4 md:grid-cols-4">
            {featureCards.map(([Icon, title, description]) => (
              <div key={title} className="rounded-lg border border-border bg-white p-5">
                <Icon className="h-5 w-5 text-blue-600" />
                <h3 className="mt-4 text-sm font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
