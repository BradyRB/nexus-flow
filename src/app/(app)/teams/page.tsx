import Link from "next/link";
import { UsersRound } from "lucide-react";
import { CreateTeamForm } from "@/components/forms/team-controls";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/server/auth";

export default async function TeamsPage() {
  const user = await requireUser();
  const memberships = await prisma.teamMember.findMany({ where: { userId: user.id }, include: { team: { include: { _count: { select: { members: true, projects: true } } } } }, orderBy: { joinedAt: "desc" } });
  return <div className="space-y-6"><PageHeader title="Teams" description="Manage shared projects and members." />
    <Card><CardHeader><CardTitle>Create a team</CardTitle></CardHeader><CardContent><CreateTeamForm /></CardContent></Card>
    <section><h2 className="mb-3 text-lg font-semibold text-slate-950">Your teams</h2>
      {memberships.length === 0 ? <div className="flex items-center gap-3 rounded-md border border-dashed border-border bg-white p-5 text-sm text-slate-500"><UsersRound className="h-5 w-5" />No teams yet.</div> : <div className="divide-y divide-border rounded-md border border-border bg-white">{memberships.map(({ team, role }) => <Link key={team.id} href={`/teams/${team.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-slate-50"><div><p className="font-medium text-slate-950">{team.name}</p><p className="mt-1 text-sm text-slate-500">{team._count.members} members · {team._count.projects} projects</p></div><span className="text-xs font-medium text-slate-500">{role === "OWNER" ? "Owner" : "Member"}</span></Link>)}</div>}
    </section>
  </div>;
}
