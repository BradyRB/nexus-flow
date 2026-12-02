import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/server/auth";
import { PageHeader } from "@/components/app/page-header";
import { accessibleProjects } from "@/server/access";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const [projects, tasks] = query ? await Promise.all([
    prisma.project.findMany({
      where: { AND: [accessibleProjects(user.id), { OR: [{ name: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] }] },
      select: { id: true, name: true, description: true }, take: 25, orderBy: { updatedAt: "desc" },
    }),
    prisma.task.findMany({
      where: { project: accessibleProjects(user.id), OR: [{ title: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] },
      select: { id: true, title: true, project: { select: { name: true } } }, take: 25, orderBy: { updatedAt: "desc" },
    }),
  ]) : [[], []];

  return (
    <div className="space-y-6">
      <PageHeader title="Search" description={query ? `Results for “${query}”` : "Enter a search term to find projects and tasks."} />
      <form action="/search" className="flex gap-2 sm:hidden">
        <input aria-label="Search projects and tasks" name="q" type="search" maxLength={120} defaultValue={query} className="h-10 min-w-0 flex-1 rounded-md border border-border bg-white px-3 text-sm" />
        <button className="rounded-md bg-blue-600 px-4 text-sm font-medium text-white">Search</button>
      </form>
      {query && projects.length === 0 && tasks.length === 0 ? <p className="text-sm text-slate-500">No matching projects or tasks.</p> : null}
      {projects.length > 0 ? <section><h2 className="mb-3 text-lg font-semibold">Projects</h2><ul className="divide-y divide-border rounded-md border border-border bg-white">{projects.map((project) => <li key={project.id} className="p-4"><Link className="font-medium text-blue-700 hover:underline" href={`/projects/${project.id}`}>{project.name}</Link>{project.description ? <p className="mt-1 text-sm text-slate-500">{project.description}</p> : null}</li>)}</ul></section> : null}
      {tasks.length > 0 ? <section><h2 className="mb-3 text-lg font-semibold">Tasks</h2><ul className="divide-y divide-border rounded-md border border-border bg-white">{tasks.map((task) => <li key={task.id} className="p-4"><Link className="font-medium text-blue-700 hover:underline" href={`/tasks/${task.id}/edit`}>{task.title}</Link><p className="mt-1 text-sm text-slate-500">{task.project.name}</p></li>)}</ul></section> : null}
    </div>
  );
}
