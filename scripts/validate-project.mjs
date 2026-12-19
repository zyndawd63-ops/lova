import fs from "node:fs/promises";
import assert from "node:assert/strict";

const read = path => fs.readFile(new URL("../" + path, import.meta.url), "utf8");
const [
  home, app, create, createJs, workspace, workspaceJs, sw, pwa, manifest,
  ownerHtml, ownerGuard, ownerSettings, catalog, localProjects, storage
] = await Promise.all([
  read("index.html"), read("app.js"), read("create.html"), read("create.js"),
  read("workspace.html"), read("workspace.js"), read("sw.js"), read("pwa.js"),
  read("manifest.webmanifest"), read("owner.html"), read("owner-preview-guard.js"),
  read("owner-workspace.js"), read("catalog-service.mjs"), read("local-projects.mjs"), read("storage.js")
]);

// The specialty catalog and platform services remain online; project documents
// are stored only in the user's browser/device.
assert.match(catalog, /from\("lova_specializations"\)/);
assert.match(catalog, /rows\.length !== 24/);
assert.doesNotMatch(catalog, /FALLBACK_SPECIALTIES|offline-catalog/);
assert.match(app, /listSpecializations\(\)/);
assert.match(app, /listLocalProjects\(\)/);
assert.doesNotMatch(app, /listCloudProjects|cloud-projects\.mjs/);
assert.match(createJs, /listSpecializations\(\)/);
assert.doesNotMatch(createJs, /saveLocalProject/);
assert.ok(createJs.includes("lova.pendingProjectDraft"));
assert.doesNotMatch(createJs, /saveLocalProject/);
assert.match(workspaceJs, /getLocalProject\(projectId\)/);
assert.ok(workspaceJs.includes("async function finishProject(choice)"));
assert.ok(workspaceJs.includes("saveLocalProject(currentProject)"));
assert.equal(workspaceJs.includes("queueLocalSave"), false);
assert.equal(workspaceJs.includes("saveLocalProject(projectSnapshot"), false);
assert.doesNotMatch(workspaceJs, /getCloudProject|saveCloudProject|cloud-projects\.mjs/);
assert.match(localProjects, /saveProject/);
assert.match(storage, /indexedDB\.open/);

assert.match(home, /href="\.\/workspace\.html"/, "Homepage must expose the unified workspace.");
assert.match(home, /href="\.\/workspace\.html">مساحة العمل</, "Homepage must provide a visible workspace action.");
assert.match(createJs, /workspace\.html\?id=/, "New projects must route into the workspace.");
assert.match(app, /workspace\.html\?id=/, "Saved project cards must route into the workspace.");
assert.match(workspace, /workspace\.css/);
assert.match(workspace, /workspace\.js/);
assert.match(workspace, /owner-preview-guard\.js/);
assert.match(workspaceJs, /function setupSpecialty/);
assert.match(ownerHtml, /owner-workspace\.js/);
assert.match(ownerGuard, /api\/v1\/owner\/mfa-check/);
assert.match(ownerSettings, /lova\.owner\.workspace\.settings/);

// The site remains online-only. Any previously installed service worker is
// unregistered and its LOVA caches are purged; no new worker is registered.
assert.match(pwa, /getRegistrations\(\)/);
assert.match(pwa, /unregister\(\)/);
assert.doesNotMatch(pwa, /serviceWorker\.register/);
assert.match(sw, /self\.registration\.unregister/);
assert.match(sw, /Intentionally no fetch handler/);
assert.doesNotMatch(sw, /addEventListener\("fetch"/);
assert.match(manifest, /يتطلب اتصالاً دائماً بالإنترنت/);

assert.ok((await read("specialty-tools.js")).length > 100000, "Shared specialty tool engine must remain available.");
for (const path of [
  "studio-preview.html", "studio-preview.js", "studio-preview.css",
  "workspace-v2.css", "workspace-cloud-sync.mjs"
]) {
  await assert.rejects(fs.access(new URL("../" + path, import.meta.url)), path + " must be absent from the repository.");
}

console.log("LOVA validation passed: 24 online specialties, device-local project storage, unified workspace routing, owner access guard, and retired offline workers.");
