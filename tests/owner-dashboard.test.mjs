import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("owner console exposes account, local project policy, settings, monitoring and security sections", () => {
  const html = read("owner.html");
  for (const section of ["overview","users","projects","settings","monitoring","security"]) {
    assert.match(html, new RegExp('data-view-target="' + section + '"'));
    assert.match(html, new RegExp('data-view="' + section + '"'));
  }
  assert.doesNotMatch(html, /data-view-target="storage"|data-view="storage"|ownerStorage|databaseUsage|حسابات الخطة المجانية|التخزين السحابي/);
  assert.match(html, /لا تحتفظ LOVA بنسخ مشاريع المستخدمين/);
});

test("owner dashboard does not render cloud project counts or storage quota metrics", () => {
  const js = read("owner.js");
  assert.doesNotMatch(js, /storage_used_bytes|storage_reserved_bytes|storage_available_bytes|storage_capacity_bytes|provider_storage_bytes|ownerStorage|cloud_projects|project_count|databaseUsage|accounts_by_plan|plans/);
  assert.match(js, /function renderDashboard/);
  assert.match(js, /function loadDashboard/);
});

test("owner dashboard access remains server-verified and loads account directory", () => {
  const html = read("owner.html");
  const js = read("owner.js");
  assert.match(js, /owner\/access-check/);
  assert.match(js, /supabase\.rpc\("get_lova_owner_users"\)/);
  assert.match(js, /await loadUsers\(\)/);
  assert.ok(html.includes('id="userRows"'));
  assert.doesNotMatch(html, /id="projectTotal"/);
});

test("owner monitoring tower runs authenticated live diagnostics and reports results", () => {
  const html = read("owner.html");
  const js = read("owner.js");
  for (const id of ["runMonitoring","monitorChecks","monitorPassed","monitorFailed","monitorLastRun","monitorOverall","monitorDiagnostic","monitorLog"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing monitoring control " + id);
  }
  assert.match(js, /async function runPlatformMonitoring/);
  assert.match(js, /health\/live/);
  assert.match(js, /api\/v1\/apps/);
  assert.match(js, /renderMonitorChecks/);
  assert.match(html, /Supabase هو المنسّق التقني وليس نموذج ذكاء اصطناعي/);
});

test("owner dashboard RPC migration excludes all project-cloud-storage accounting", async () => {
  const migration = read("supabase/migrations/20261219000000_remove_cloud_project_storage_from_owner_dashboard.sql");
  for (const legacy of ["storage_accounts", "storage.objects", "storage_capacity_settings", "storage_upload_sessions", "lova_projects", "cloud_projects", "storage_used_bytes", "database_bytes", "quota_bytes"]) {
    assert.equal(migration.includes(legacy), false, "migration still references " + legacy);
  }
  assert.match(migration, /get_lova_owner_dashboard/);
  assert.match(migration, /get_lova_owner_users/);
  assert.match(migration, /public\.lova_owners/);
  assert.match(migration, /REVOKE ALL/);
});
