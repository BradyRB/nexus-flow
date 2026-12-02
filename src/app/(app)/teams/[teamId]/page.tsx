import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/app/page-header";
import { InviteControl, TeamActionButton } from "@/components/forms/team-controls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { deleteTeamAction, leaveTeamAction, removeTeamMemberAction, revokeTeamInviteAction } from "@/server/teams";

export default async function TeamPage({ params }: { params: Promise<{ teamId: string }> }) {
  const user = await requireUser();
  const { teamId } = await params;
  const membership = await prisma.teamMember.findUnique({ where: { teamId_userId: { teamId, userId: user.id } }, select: { role: true } });
  if (!membership) notFound();
  const owner = membership.role === "OWNER";
  const team = await prisma.team.findUnique({ where: { id: teamId }, include: {
    members: { include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { joinedAt: "asc" } },
    projects: { select: { id: true, name: true, status: true }, orderBy: { updatedAt: "desc" } },
    ...(owner ? { invitations: { where: { usedAt: null, expiresAt: { gt: new Date() } }, select: { id: true, expiresAt: true }, orderBy: { createdAt: "desc" } } } : {}),
  } });
  if (!team) notFound();
  const invitations = "invitations" in team ? team.invitations : [];
  return <div className="space-y-6"><PageHeader title={team.name} description={owner ? "Team owner" : "Team member"} actions={owner ? <TeamActionButton label="Delete team" confirm="Permanently delete this team and all its projects, tasks, and activity?" action={deleteTeamAction.bind(null, team.id)} /> : <TeamActionButton label="Leave team" confirm="Leave this team and lose access to its projects?" action={leaveTeamAction.bind(null, team.id)} />} />
    <Card><CardHeader><CardTitle>Members</CardTitle></CardHeader><CardContent><div className="divide-y divide-border">{team.members.map((member) => <div key={member.userId} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-medium">{member.user.name ?? member.user.email}</p><p className="text-sm text-slate-500">{member.user.email} · {member.role === "OWNER" ? "Owner" : "Member"}</p></div>{owner && member.role !== "OWNER" ? <TeamActionButton label="Remove" confirm="Remove this member and their access to all team projects?" action={removeTeamMemberAction.bind(null, team.id, member.userId)} /> : null}</div>)}</div></CardContent></Card>
    {owner ? <Card><CardHeader><CardTitle>Invitations</CardTitle></CardHeader><CardContent className="space-y-4"><InviteControl teamId={team.id} />{invitations.length ? <div className="divide-y divide-border">{invitations.map((invite) => <div key={invite.id} className="flex items-center justify-between gap-3 py-2 text-sm text-slate-500"><span>Expires {formatDate(invite.expiresAt)}</span><TeamActionButton label="Revoke" confirm="Revoke this invitation link?" action={revokeTeamInviteAction.bind(null, team.id, invite.id)} /></div>)}</div> : null}</CardContent></Card> : null}
    <Card><CardHeader><CardTitle>Team projects</CardTitle></CardHeader><CardContent>{team.projects.length ? <div className="divide-y divide-border">{team.projects.map((project) => <Link key={project.id} href={`/projects/${project.id}`} className="flex justify-between gap-3 py-3 text-sm hover:text-blue-600"><span className="font-medium">{project.name}</span><span className="text-slate-500">{project.status.replaceAll("_", " ")}</span></Link>)}</div> : <p className="text-sm text-slate-500">No projects in this team yet.</p>}<Button asChild variant="secondary" className="mt-4"><Link href={`/projects/new?teamId=${encodeURIComponent(team.id)}`}>Create project</Link></Button></CardContent></Card>
  </div>;
}
