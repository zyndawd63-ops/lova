import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("new projects remain session-only until the user explicitly chooses to retain them", async () => {
  const create = await read("create.js");
  const html = await read("create.html");
  const adapter = await read("local-projects.mjs");
  const storage = await read("storage.js");
  assert.doesNotMatch(create, /saveLocalProject|saveProject\(/);
  assert.ok(create.includes("workspace.html?id="));
  assert.ok(create.includes("lova.pendingProjectDraft"));
  assert.match(create, /لا تُحفظ مشاريعك تلقائياً/);
  assert.doesNotMatch(create, /FREE_PROJECT_LIMIT|max_projects|saveCloudProject/);
  assert.match(html, /storage\.js/);
  assert.match(storage, /indexedDB\.open/);
  assert.match(adapter, /LOVAStorage/);
});

test("workspace editing does not persist automatically and exposes explicit retention choices", async () => {
  const workspace = await read("workspace.js");
  const html = await read("workspace.html");
  assert.match(workspace, /getLocalProject\(projectId\)/);
  assert.doesNotMatch(workspace, /queueLocalSave|saveLocalProject\(projectSnapshot/);
  assert.match(workspace, /async function finishProject\(choice\)/);
  assert.match(workspace, /saveLocalProject\(currentProject\)/);
  assert.ok(workspace.includes('choice==="device"') || workspace.includes('choice==="both"'));
  assert.ok(workspace.includes('choice==="export"') || workspace.includes('choice==="both"'));
  assert.ok(html.includes('id="finishDialog"'));
  for (const choice of ["device","export","both","continue"]) assert.ok(html.includes('data-finish-choice="' + choice + '"'), "missing " + choice + " choice");
  assert.doesNotMatch(workspace, /getCloudProject|cloud-projects\.mjs|saveCloudProject/);
});

test("project library contains only explicitly saved device-local projects", async () => {
  const app = await read("app.js");
  const html = await read("projects.html");
  assert.match(app, /listLocalProjects/);
  assert.doesNotMatch(app, /listCloudProjects|cloud-projects\.mjs|project\.isCloud/);
  assert.match(app, /محفوظ على هذا الجهاز/);
  assert.doesNotMatch(html, /نسخ سحابية|value="cloud"/);
  assert.match(html, /storage\.js/);
});

test("owner dashboard does not expose storage quotas or project counts", async () => {
  const owner = await read("owner.html");
  const script = await read("owner.js");
  assert.doesNotMatch(owner, /data-view="storage"|التخزين السحابي|حصة التخزين/);
  assert.match(owner, /لا تحتفظ LOVA بنسخ مشاريع المستخدمين/);
  assert.doesNotMatch(script, /ownerStorage|storage_used_bytes|cloud_projects|project_count/);
});

test("account settings do not offer cloud project synchronization", async () => {
  const html = await read("account.html");
  const script = await read("account.js");
  assert.doesNotMatch(html, /syncProjects|مزامنة مشاريعي/);
  assert.doesNotMatch(script, /syncLocalProjects|syncProjectsBidirectional|ensure_my_storage_account/);
  assert.match(html, /لا تتم مزامنتها أو رفعها إلى خوادم LOVA/);
});

test("local-first storage does not silently delete existing legacy browser data", async () => {
  const storage = await read("storage.js");
  assert.match(storage, /legacy-localstorage-v1/);
  assert.match(storage, /legacyCopyPreserved:true/);
  assert.doesNotMatch(storage, /localStorage\.removeItem\(legacyKey\)/);
});
