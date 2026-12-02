// Uses a uniquely named temporary PostgreSQL schema; no existing schema is modified.
/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { randomBytes, createHash } = require("node:crypto");
const { spawn, spawnSync } = require("node:child_process");
const net = require("node:net");
const fs = require("node:fs");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const schema = `nexusflow_test_${randomBytes(8).toString("hex")}`;
const directUrl = new URL(process.env.DIRECT_URL || process.env.DATABASE_URL);
if (directUrl.hostname.endsWith(".neon.tech")) directUrl.hostname = directUrl.hostname.replace(/-pooler(?=\.)/, "");
if (!directUrl.searchParams.has("connect_timeout")) directUrl.searchParams.set("connect_timeout", "30");
if (!directUrl.searchParams.has("pool_timeout")) directUrl.searchParams.set("pool_timeout", "45");
const admin = new PrismaClient({ datasources: { db: { url: directUrl.toString() } } });
let db;
let server;
let created = false;

async function freePort() {
  const socket = net.createServer();
  await new Promise((resolve) => socket.listen(0, "127.0.0.1", resolve));
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

async function main() {
  assert.match(schema, /^nexusflow_test_[a-f0-9]{16}$/);
  await admin.$executeRawUnsafe(`CREATE SCHEMA "${schema}"`);
  created = true;
  const dbUrl = new URL(directUrl);
  dbUrl.searchParams.set("schema", schema);
  const port = await freePort();
  const origin = `http://localhost:${port}`;
  const env = { ...process.env, DATABASE_URL: dbUrl.toString(), AUTH_URL: origin, NODE_ENV: "production" };
  const migration = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "deploy"], { env, encoding: "utf8", timeout: 120000 });
  if (migration.status !== 0) throw new Error(`Isolated migration failed: ${migration.stderr || migration.stdout}`);
  const drift = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "diff", "--from-schema-datasource", "prisma/schema.prisma", "--to-schema-datamodel", "prisma/schema.prisma", "--exit-code"], { env, encoding: "utf8", timeout: 120000 });
  if (drift.status !== 0) throw new Error(`Migration schema mismatch: ${drift.stderr || drift.stdout}`);
  db = new PrismaClient({ datasources: { db: { url: dbUrl.toString() } } });
  const password = `Test-${randomBytes(16).toString("hex")}`;
  const passwordHash = await bcrypt.hash(password, 10);
  const users = await Promise.all(["owner", "member", "outsider"].map((name) => db.user.create({ data: { name, email: `${name}@example.test`, password: passwordHash } })));
  const [owner, member, outsider] = users;
  server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(port)], { env, stdio: "ignore" });
  for (let i = 0; i < 120; i++) {
    try { if ((await fetch(`${origin}/login`)).ok) break; } catch { /* starting */ }
    if (i === 119) throw new Error("Test server did not start.");
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  async function login(email) {
    const csrfResponse = await fetch(`${origin}/api/auth/csrf`);
    const { csrfToken } = await csrfResponse.json();
    const cookies = csrfResponse.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
    const response = await fetch(`${origin}/api/auth/callback/credentials`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", cookie: cookies }, body: new URLSearchParams({ csrfToken, email, password, callbackUrl: `${origin}/dashboard` }), redirect: "manual" });
    assert.equal(response.status, 302);
    const cookie = response.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
    assert.ok((await (await fetch(`${origin}/api/auth/session`, { headers: { cookie } })).json()).user?.id);
    return cookie;
  }
  const [ownerCookie, memberCookie, outsiderCookie] = await Promise.all(users.map((u) => login(u.email)));
  const manifest = JSON.parse(fs.readFileSync(".next/server/server-reference-manifest.json", "utf8"));
  const actionIds = Object.fromEntries(Object.entries(manifest.node).map(([id, info]) => [info.exportedName, id]));
  async function action(name, args, cookie, path = "/teams") {
    assert.ok(actionIds[name], `Missing server action ${name}`);
    const response = await fetch(`${origin}${path}`, { method: "POST", headers: { "content-type": "application/json", "next-action": actionIds[name], origin, cookie }, body: JSON.stringify(args) });
    return { status: response.status, redirect: response.headers.get("x-action-redirect"), body: await response.text() };
  }
  async function page(path, cookie) {
    const response = await fetch(`${origin}${path}`, { headers: { cookie } });
    return { status: response.status, html: await response.text() };
  }

  assert.equal((await action("createTeamAction", [{ name: "Test team" }], ownerCookie)).status, 200);
  const team = await db.team.findFirstOrThrow({ where: { name: "Test team" } });
  assert.equal((await db.teamMember.findUniqueOrThrow({ where: { teamId_userId: { teamId: team.id, userId: owner.id } } })).role, "OWNER");
  assert.ok((await page(`/teams/${team.id}`, ownerCookie)).html.includes(`/projects/new?teamId=${team.id}`));
  assert.match((await page(`/projects/new?teamId=${team.id}`, ownerCookie)).html, /Test team/);
  const inviteResult = await action("createTeamInviteAction", [team.id], ownerCookie);
  const token = inviteResult.body.match(/"token":"([A-Za-z0-9_-]{43})"/)?.[1];
  assert.ok(token, "Invitation token was not returned");
  const invite = await db.teamInvite.findUniqueOrThrow({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } });
  assert.notEqual(invite.tokenHash, token);
  const loginRedirect = await fetch(`${origin}/join/${token}`, { redirect: "manual" });
  assert.match(loginRedirect.headers.get("location"), /callbackUrl/);
  assert.ok(decodeURIComponent(loginRedirect.headers.get("location")).includes(`/join/${token}`));
  const signupHtml = (await page(`/signup?callbackUrl=${encodeURIComponent(`/join/${token}`)}`, "")).html;
  assert.ok(signupHtml.includes("callbackUrl"));
  const signup = await action("signupAction", [{ name: "Invite signup", email: "signup@example.test", password }, `/join/${token}`], "", "/signup");
  assert.ok(signup.redirect?.includes(`/join/${token}`), "Signup did not return to the invitation");
  assert.match((await page(`/join/${token}`, memberCookie)).html, /Test team/);
  assert.match((await action("acceptTeamInviteAction", [token], memberCookie)).body, /"ok":true/);
  assert.equal((await db.teamMember.findUniqueOrThrow({ where: { teamId_userId: { teamId: team.id, userId: member.id } } })).role, "MEMBER");
  assert.match((await action("acceptTeamInviteAction", [token], outsiderCookie)).body, /"ok":false/);
  assert.equal(await db.teamMember.count({ where: { teamId: team.id } }), 2);

  const projectInput = { name: "Shared project", description: "Shared description", status: "ACTIVE", priority: "MEDIUM", dueDate: "", teamId: team.id };
  assert.match((await action("createProjectAction", [projectInput], outsiderCookie, "/projects/new")).body, /"ok":false/);
  assert.match((await action("createProjectAction", [projectInput], ownerCookie, "/projects/new")).body, /"ok":true/);
  const project = await db.project.findFirstOrThrow({ where: { teamId: team.id } });
  assert.match((await page(`/projects/${project.id}`, memberCookie)).html, /Shared project/);
  assert.doesNotMatch((await page(`/projects/${project.id}`, outsiderCookie)).html, /Shared description/);
  assert.match((await page("/search?q=Shared%20project", memberCookie)).html, /Shared project/);
  assert.match((await page("/search?q=Shared%20project", outsiderCookie)).html, /No matching projects or tasks/);
  const personalInput = { ...projectInput, name: "Personal project", description: "Private before sharing", teamId: "" };
  assert.match((await action("createProjectAction", [personalInput], ownerCookie, "/projects/new")).body, /"ok":true/);
  const personal = await db.project.findFirstOrThrow({ where: { name: personalInput.name } });
  assert.doesNotMatch((await page(`/projects/${personal.id}`, memberCookie)).html, /Private before sharing/);

  const taskInput = { title: "Shared task", description: "", status: "TODO", priority: "MEDIUM", dueDate: "", projectId: project.id, assigneeId: outsider.id };
  assert.match((await action("createTaskAction", [taskInput], memberCookie, "/tasks/new")).body, /"ok":false/);
  assert.equal(await db.task.count({ where: { projectId: project.id } }), 0);
  taskInput.assigneeId = member.id;
  assert.match((await action("createTaskAction", [taskInput], ownerCookie, "/tasks/new")).body, /"ok":true/);
  const task = await db.task.findFirstOrThrow({ where: { projectId: project.id } });
  assert.match((await action("updateTaskAction", [task.id, { ...taskInput, projectId: personal.id }], ownerCookie, `/tasks/${task.id}/edit`)).body, /"ok":false/);
  assert.equal((await db.task.findUniqueOrThrow({ where: { id: task.id } })).projectId, project.id);
  assert.match((await action("updateProjectAction", [personal.id, { ...personalInput, teamId: team.id }], ownerCookie, `/projects/${personal.id}/edit`)).body, /"ok":true/);
  assert.match((await page(`/projects/${personal.id}`, memberCookie)).html, /Private before sharing/);
  await action("updateProjectAction", [project.id, { ...projectInput, name: "Unauthorized change" }], outsiderCookie, `/projects/${project.id}/edit`);
  assert.equal((await db.project.findUniqueOrThrow({ where: { id: project.id } })).name, "Shared project");
  await action("removeTeamMemberAction", [team.id, owner.id], memberCookie, `/teams/${team.id}`);
  assert.ok(await db.teamMember.findUnique({ where: { teamId_userId: { teamId: team.id, userId: owner.id } } }));
  const [removeResult] = await Promise.all([
    action("removeTeamMemberAction", [team.id, member.id], ownerCookie, `/teams/${team.id}`),
    action("createTaskAction", [{ ...taskInput, title: "Concurrent assignment", assigneeId: member.id }], memberCookie, "/tasks/new"),
  ]);
  assert.equal(removeResult.status, 200);
  assert.equal(await db.teamMember.findUnique({ where: { teamId_userId: { teamId: team.id, userId: member.id } } }), null);
  assert.equal((await db.task.findUniqueOrThrow({ where: { id: task.id } })).assigneeId, null);
  assert.equal(await db.task.count({ where: { project: { teamId: team.id }, assigneeId: member.id } }), 0);
  assert.doesNotMatch((await page(`/projects/${project.id}`, memberCookie)).html, /Shared description/);
  await action("updateProjectAction", [project.id, { ...projectInput, name: "Revoked member change" }], memberCookie, `/projects/${project.id}/edit`);
  assert.equal((await db.project.findUniqueOrThrow({ where: { id: project.id } })).name, "Shared project");
  const concurrentInvite = await action("createTeamInviteAction", [team.id], ownerCookie);
  const concurrentToken = concurrentInvite.body.match(/"token":"([A-Za-z0-9_-]{43})"/)?.[1];
  assert.ok(concurrentToken);
  const attempts = await Promise.all([
    action("acceptTeamInviteAction", [concurrentToken], memberCookie),
    action("acceptTeamInviteAction", [concurrentToken], outsiderCookie),
  ]);
  assert.equal(attempts.filter((attempt) => /"ok":true/.test(attempt.body)).length, 1);
  assert.equal(await db.teamMember.count({ where: { teamId: team.id } }), 2);
  const inviteTwo = await action("createTeamInviteAction", [team.id], ownerCookie);
  const tokenTwo = inviteTwo.body.match(/"token":"([A-Za-z0-9_-]{43})"/)?.[1];
  assert.ok(tokenTwo);
  const revoke = await db.teamInvite.findUniqueOrThrow({ where: { tokenHash: createHash("sha256").update(tokenTwo).digest("hex") } });
  await action("revokeTeamInviteAction", [team.id, revoke.id], ownerCookie, `/teams/${team.id}`);
  assert.match((await action("acceptTeamInviteAction", [tokenTwo], outsiderCookie)).body, /"ok":false/);
  const inviteThree = await action("createTeamInviteAction", [team.id], ownerCookie);
  const tokenThree = inviteThree.body.match(/"token":"([A-Za-z0-9_-]{43})"/)?.[1];
  assert.ok(tokenThree);
  await db.teamInvite.update({ where: { tokenHash: createHash("sha256").update(tokenThree).digest("hex") }, data: { expiresAt: new Date(0) } });
  assert.match((await action("acceptTeamInviteAction", [tokenThree], outsiderCookie)).body, /"ok":false/);
  await action("deleteTeamAction", [team.id], outsiderCookie, `/teams/${team.id}`);
  assert.ok(await db.team.findUnique({ where: { id: team.id } }));
  assert.equal((await action("deleteTeamAction", [team.id], ownerCookie, `/teams/${team.id}`)).status, 200);
  assert.equal(await db.team.findUnique({ where: { id: team.id } }), null);
  assert.equal(await db.project.findUnique({ where: { id: project.id } }), null);
  console.log("PASS: isolated migration, signup return, invitations (including concurrent use, revoked, expired), sharing, search and authorization isolation, assignment, member removal and team deletion");
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (server) server.kill();
  if (db) await db.$disconnect();
  if (created && /^nexusflow_test_[a-f0-9]{16}$/.test(schema)) await admin.$executeRawUnsafe(`DROP SCHEMA "${schema}" CASCADE`);
  await admin.$disconnect();
});
