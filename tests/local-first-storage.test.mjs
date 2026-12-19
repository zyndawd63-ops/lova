import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("new projects are created in IndexedDB without requiring a cloud account", async () => {
  const create = await read("create.js");
  const html = await read("create.html");
  const adapter = await read("local-projects.mjs");
  const storage = await read("storage.js");
  assert.match(create, /listLocalProjects/);
  assert.match(create, /saveLocalProject/);
  assert.doesNotMatch(create, /saveCloudProject/);
  assert.match(html, /storage\.js/);
  assert.match(storage, /indexedDB\.open/);
  assert.match(adapter, /LOVAStorage/);
});

test("workspace saves locally and only reads cloud projects as a legacy fallback", async () => {
  const workspace = await read("workspace.js");
  assert.match(workspace, /saveLocalProject\(currentProject\)/);
  assert.match(workspace, /getLocalProject\(projectId\)/);
  assert.match(workspace, /getCloudProject\(projectId\)/);
  assert.match(workspace, /نُسخت نسخة من المشروع السحابي إلى هذا الجهاز/);
  assert.doesNotMatch(workspace, /saveCloudProject/);
});

test("project library includes local projects and keeps cloud projects as optional legacy entries", async () => {
  const app = await read("app.js");
  const html = await read("projects.html");
  assert.match(app, /listLocalProjects/);
  assert.match(app, /listCloudProjects/);
  assert.match(app, /نسخة سحابية قديمة/);
  assert.match(html, /محلية على الجهاز/);
  assert.match(html, /storage\.js/);
});

test("local-first storage does not silently delete existing legacy browser data", async () => {
  const storage = await read("storage.js");
  assert.match(storage, /legacy-localstorage-v1/);
  assert.match(storage, /legacyCopyPreserved:true/);
  assert.doesNotMatch(storage, /localStorage\.removeItem\(legacyKey\)/);
});
