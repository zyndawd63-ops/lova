import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("signed-in users have account settings and a local-only project storage explanation", () => {
  const html = read("account.html");
  for (const id of ["signedInPanel","userPreferences","displayName","phoneNumber","saveUserPreferences","accountSecurity","newEmail","changeEmail","newPassword","newPasswordConfirm","changePassword","accountSync","signOut"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing account setting " + id);
  }
  assert.match(html, /dir="rtl"/);
  assert.match(html, /لا تتم مزامنتها أو رفعها إلى خوادم LOVA/);
  assert.doesNotMatch(html, /syncProjects|مزامنة مشاريعي/);
  assert.doesNotMatch(html, /avatar|biography|السيرة الذاتية|صورة شخصية/i);
});

test("name and mobile number persist to the authenticated Supabase user profile", () => {
  const js = read("account.js");
  assert.match(js, /supabase\.auth\.updateUser\(\{data:\{display_name:prefs\.displayName,phone_number:prefs\.phoneNumber\}\}\)/);
  assert.match(js, /metadata\.phone_number/);
  assert.match(js, /lova\.user\.preferences\./);
});

test("email and password changes use Supabase Auth without storing plaintext passwords", () => {
  const js = read("account.js");
  assert.match(js, /async function requestEmailChange/);
  assert.match(js, /supabase\.auth\.updateUser\(\{email\}\)/);
  assert.match(js, /async function applyPasswordUpdate/);
  assert.match(js, /supabase\.auth\.updateUser\(\{ password \}\)/);
  assert.match(js, /changeEmail.*addEventListener/);
  assert.match(js, /changePassword.*addEventListener/);
  assert.doesNotMatch(js, /localStorage\.setItem\([^,]*password/i);
});

test("account settings retain responsive navigation and optional external file providers", () => {
  const html=read("account.html"), css=read("account-create-redesign.css");
  assert.match(html, /class="account-settings-nav"/);
  for (const id of ["userPreferences","accountSecurity","accountSync","cloudStorage"]) {
    assert.ok(html.includes('href="#' + id + '"'), "missing account section link " + id);
  }
  assert.match(html, /id="storageProvider"/);
  assert.doesNotMatch(html, /href="\.\/owner\.html"/);
  assert.match(css, /\.account-settings-layout/);
  assert.match(css, /\.account-settings-nav/);
  assert.match(css, /@media\(max-width:760px\)/);
});

test("account settings do not expose project cloud synchronization", () => {
  const js=read("account.js"),html=read("account.html");
  assert.doesNotMatch(js, /syncLocalProjects|syncProjectsBidirectional|ensure_my_storage_account/);
  assert.doesNotMatch(html, /syncProjects|مزامنة مشاريعي/);
});
