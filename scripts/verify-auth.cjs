// Run against a running local server and a dedicated test database.
/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();
const origin = process.env.TEST_ORIGIN || "http://localhost:3000";
const suffix = randomUUID();
const email = `nexusflow-test-${suffix}@example.test`;
const password = randomUUID();
let ownerId;
let otherId;

async function main() {
  const owner = await prisma.user.create({ data: { email, name: "Test Owner", password: await bcrypt.hash(password, 10) } });
  ownerId = owner.id;
  const other = await prisma.user.create({ data: { email: `nexusflow-other-${suffix}@example.test`, name: "Other Test User" } });
  otherId = other.id;
  await prisma.project.createMany({ data: Array.from({ length: 7 }, (_, i) => ({ name: `Test project ${i}`, ownerId, status: "ACTIVE" })) });
  const project = await prisma.project.findFirstOrThrow({ where: { ownerId } });
  await prisma.task.createMany({ data: Array.from({ length: 11 }, (_, i) => ({ title: `Test task ${i}`, projectId: project.id })) });
  const otherProject = await prisma.project.create({ data: { name: "Other user project", ownerId: otherId } });

  const unauthenticated = await fetch(`${origin}/dashboard`, { redirect: "manual" });
  assert.equal(unauthenticated.status, 307);
  assert.match(unauthenticated.headers.get("location"), /\/login/);

  const csrfResponse = await fetch(`${origin}/api/auth/csrf`);
  const { csrfToken } = await csrfResponse.json();
  const csrfCookies = csrfResponse.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  const login = await fetch(`${origin}/api/auth/callback/credentials`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: csrfCookies },
    body: new URLSearchParams({ csrfToken, email, password, callbackUrl: `${origin}/dashboard` }),
    redirect: "manual",
  });
  assert.equal(login.status, 302);
  const cookie = login.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  const session = await (await fetch(`${origin}/api/auth/session`, { headers: { cookie } })).json();
  assert.equal(session.user.id, ownerId);
  const dashboard = await fetch(`${origin}/dashboard`, { headers: { cookie } });
  const html = await dashboard.text();
  assert.equal(dashboard.status, 200);
  assert.match(html, /Test project/);
  assert.match(html, /Tracked tasks/);
  assert.match(html, />\s*11\s*</);
  assert.match(html, />\s*7\s*</);
  const newTaskPage = await (await fetch(`${origin}/tasks/new`, { headers: { cookie } })).text();
  assert.doesNotMatch(newTaskPage, /\$2[aby]\$10\$/);
  const own = await fetch(`${origin}/projects/${project.id}`, { headers: { cookie }, redirect: "manual" });
  assert.equal(own.status, 200);
  const foreign = await fetch(`${origin}/projects/${otherProject.id}`, { headers: { cookie }, redirect: "manual" });
  const foreignHtml = await foreign.text();
  assert.ok(foreign.status === 404 || /NEXT_HTTP_ERROR_FALLBACK;404|This page could not be found/.test(foreignHtml));
  assert.doesNotMatch(foreignHtml, /Other user project/);
  const searchOwn = await (await fetch(`${origin}/search?q=Test%20project`, { headers: { cookie } })).text();
  assert.match(searchOwn, /Test project/);
  const searchForeign = await (await fetch(`${origin}/search?q=Other%20user%20project`, { headers: { cookie } })).text();
  assert.match(searchForeign, /No matching projects or tasks/);
  assert.doesNotMatch(searchForeign, /href="\/projects\/[^\"]+"[^>]*>Other user project/);
  const settings = await fetch(`${origin}/settings`, { headers: { cookie } });
  assert.match(await settings.text(), /Connect Google/);
  await prisma.user.delete({ where: { id: ownerId } });
  ownerId = undefined;
  const stale = await fetch(`${origin}/settings`, { headers: { cookie }, redirect: "manual" });
  const staleHtml = await stale.text();
  assert.ok(stale.headers.get("location")?.includes("/session-expired") || staleHtml.includes("/session-expired"));
  console.log("PASS: credentials session, private routes, owned project, cross-user denial, scoped search, Google linking entry point, dashboard, deleted-account session");
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (ownerId) await prisma.user.delete({ where: { id: ownerId } });
  if (otherId) await prisma.user.delete({ where: { id: otherId } });
  await prisma.$disconnect();
});
