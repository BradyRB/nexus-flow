"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { teamNameSchema } from "@/lib/validations";
import { requireUser } from "@/server/auth";

const idSchema = z.string().min(1).max(128);
const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function requireTeamOwner(teamId: string, userId: string) {
  const membership = await prisma.teamMember.findUnique({ where: { teamId_userId: { teamId, userId } }, select: { role: true } });
  if (membership?.role !== "OWNER") throw new Error("Team not found or access denied.");
}

export async function createTeamAction(values: { name: string }) {
  const user = await requireUser();
  const parsed = teamNameSchema.safeParse(values);
  if (!parsed.success) return { ok: false, message: "Enter a team name of 2 to 80 characters." };
  const team = await prisma.team.create({
    data: { name: parsed.data.name, members: { create: { userId: user.id, role: "OWNER" } } },
    select: { id: true },
  });
  revalidatePath("/teams");
  return { ok: true, redirectTo: `/teams/${team.id}` };
}

export async function createTeamInviteAction(teamId: string) {
  const user = await requireUser();
  idSchema.parse(teamId);
  await requireTeamOwner(teamId, user.id);
  const token = randomBytes(32).toString("base64url");
  await prisma.teamInvite.create({
    data: { teamId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  });
  revalidatePath(`/teams/${teamId}`);
  return { ok: true, token };
}

export async function revokeTeamInviteAction(teamId: string, inviteId: string) {
  const user = await requireUser();
  idSchema.parse(teamId);
  idSchema.parse(inviteId);
  await requireTeamOwner(teamId, user.id);
  await prisma.teamInvite.deleteMany({ where: { id: inviteId, teamId, usedAt: null } });
  revalidatePath(`/teams/${teamId}`);
}

export async function acceptTeamInviteAction(token: string) {
  const user = await requireUser();
  if (!tokenSchema.safeParse(token).success) return { ok: false, message: "This invitation is invalid or has expired." };
  const result = await prisma.$transaction(async (tx) => {
    const invite = await tx.teamInvite.findUnique({ where: { tokenHash: hashToken(token) }, select: { id: true, teamId: true, usedAt: true, expiresAt: true } });
    if (!invite || invite.usedAt || invite.expiresAt <= new Date()) return null;
    const claimed = await tx.teamInvite.updateMany({ where: { id: invite.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
    if (claimed.count !== 1) return null;
    await tx.teamMember.upsert({ where: { teamId_userId: { teamId: invite.teamId, userId: user.id } }, create: { teamId: invite.teamId, userId: user.id }, update: {} });
    return invite.teamId;
  });
  if (!result) return { ok: false, message: "This invitation is invalid, expired, or already used." };
  revalidatePath("/teams");
  return { ok: true, redirectTo: `/teams/${result}` };
}

export async function removeTeamMemberAction(teamId: string, memberId: string) {
  const user = await requireUser();
  idSchema.parse(teamId);
  idSchema.parse(memberId);
  await requireTeamOwner(teamId, user.id);
  if (memberId === user.id) throw new Error("The owner cannot remove themselves.");
  await prisma.$transaction(async (tx) => {
    const removed = await tx.teamMember.deleteMany({ where: { teamId, userId: memberId, role: "MEMBER" } });
    if (removed.count) await tx.task.updateMany({ where: { project: { teamId }, assigneeId: memberId }, data: { assigneeId: null } });
  });
  revalidatePath(`/teams/${teamId}`);
}

export async function leaveTeamAction(teamId: string) {
  const user = await requireUser();
  idSchema.parse(teamId);
  await prisma.$transaction(async (tx) => {
    const removed = await tx.teamMember.deleteMany({ where: { teamId, userId: user.id, role: "MEMBER" } });
    if (!removed.count) throw new Error("The owner cannot leave the team.");
    await tx.task.updateMany({ where: { project: { teamId }, assigneeId: user.id }, data: { assigneeId: null } });
  });
  revalidatePath("/teams");
  return { ok: true, redirectTo: "/teams" };
}

export async function deleteTeamAction(teamId: string) {
  const user = await requireUser();
  idSchema.parse(teamId);
  await requireTeamOwner(teamId, user.id);
  await prisma.team.delete({ where: { id: teamId, members: { some: { userId: user.id, role: "OWNER" } } } });
  revalidatePath("/teams");
  return { ok: true, redirectTo: "/teams" };
}

export async function getInvitePreview(token: string) {
  await requireUser();
  if (!tokenSchema.safeParse(token).success) return null;
  return prisma.teamInvite.findFirst({ where: { tokenHash: hashToken(token), usedAt: null, expiresAt: { gt: new Date() } }, select: { team: { select: { name: true } } } });
}
