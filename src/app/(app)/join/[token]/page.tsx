import Link from "next/link";
import { AcceptInvite } from "@/components/forms/team-controls";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getInvitePreview } from "@/server/teams";

export default async function JoinTeamPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await getInvitePreview(token);
  return <div className="mx-auto max-w-xl"><Card><CardHeader><CardTitle>Team invitation</CardTitle></CardHeader><CardContent className="space-y-4">{invite ? <><p className="text-sm text-slate-600">You have been invited to join <strong>{invite.team.name}</strong>.</p><AcceptInvite token={token} /></> : <><p className="text-sm text-slate-600">This invitation is invalid, expired, or already used.</p><Link href="/teams" className="text-sm font-medium text-blue-600 hover:underline">Go to teams</Link></>}</CardContent></Card></div>;
}
