import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const app = await read("app.js");
const create = await read("create.js");
const workspace = await read("workspace.js");
const projects = await read("projects.html");
const owner = await read("owner.js");
const ownerHtml = await read("owner.html");
const account = await read("account.js");
const specialtyTools = await read("specialty-tools.js");
const accountHtml = await read("account.html");
const api = await read("supabase/functions/lova-api/index.ts");

test("project creation keeps a temporary session draft and does not create a saved record", () => {
  assert.doesNotMatch(create, /saveLocalProject|saveProject\(/);
  assert.match(create, /lova\.pendingProjectDraft/);
  assert.match(create, /لا تُحفظ مشاريعك تلقائياً/);
  assert.doesNotMatch(create, /FREE_PROJECT_LIMIT|max_projects|saveCloudProject/);
});

test("workspace persists only after an explicit user choice and never uses cloud project records", () => {
  assert.doesNotMatch(workspace, /queueLocalSave|saveLocalProject\(projectSnapshot/);
  assert.match(workspace, /async function finishProject\(choice\)/);
  assert.match(workspace, /saveLocalProject\(currentProject\)/);
  assert.match(workspace, /getLocalProject\(projectId\)/);
  assert.doesNotMatch(workspace, /getCloudProject|saveCloudProject|cloud-projects\.mjs/);
});

test("integrated specialty editors keep edits in memory and never auto-save or cloud-sync projects", () => {
  assert.equal(specialtyTools.includes("window.LOVAStorage.saveProject"), false);
  assert.equal(specialtyTools.includes("window.LOVACloudSync?.schedule"), false);
  assert.ok(specialtyTools.includes("window.LOVA_FLUSH_ACTIVE_EDITOR=saveNow"));
  assert.ok(specialtyTools.includes("function commitEditorDraft"));
  assert.ok(specialtyTools.includes("lova:project-dirty"));
  assert.ok(specialtyTools.includes("lova:project-exported"));
  assert.ok(workspace.includes("lova:project-dirty"));
  assert.ok(workspace.includes("beforeunload"));
  assert.ok(workspace.includes("function markSaved"));
  assert.match(specialtyTools, /specialtyWorkspaceActive=editorId/);
});
test("project library reads explicitly saved local projects and supports export, import, and local delete", () => {
  assert.match(app, /listLocalProjects/);
  assert.match(app, /deleteLocalProject/);
  assert.match(app, /تصدير نسخة/);
  assert.match(app, /فتح مساحة العمل/);
  assert.doesNotMatch(app, /listCloudProjects|cloud-projects\.mjs/);
  assert.doesNotMatch(projects, /نسخ سحابية|value="cloud"/);
});

test("owner dashboard contains no project storage quota or storage accounting view", () => {
  assert.doesNotMatch(ownerHtml, /data-view="storage"|التخزين السحابي|حصة التخزين/);
  assert.doesNotMatch(owner, /ownerStorage|storage_used_bytes|storage_reserved_bytes|cloud_projects|project_count/);
  assert.match(ownerHtml, /لا تحتفظ LOVA بنسخ مشاريع المستخدمين/);
});

test("admin keeps account access and platform monitoring while project files remain private to devices", () => {
  assert.match(owner, /owner\/access-check/);
  assert.match(owner, /get_lova_owner_users/);
  assert.match(ownerHtml, /data-view-target="users"/);
  assert.match(ownerHtml, /data-view-target="monitoring"/);
});

test("external Box and Dropbox file tools remain separate from LOVA project storage", () => {
  assert.match(account, /refreshProviderFiles/);
  assert.match(account, /uploadProviderFile/);
  assert.match(accountHtml, /id="storageProvider"/);
  assert.match(accountHtml, /id="storageFiles"/);
  assert.match(api, /cloudFilesMatch/);
  assert.match(api, /storageAccessToken\(provider, user\.id\)/);
});
