import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
test("LOVA is installable as a standalone app with local project storage", async () => {
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  const html = await read("index.html");
  const pwa = await read("pwa.js");
  assert.equal(manifest.display, "standalone");
  assert.match(manifest.start_url, /index\.html/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(pwa, /beforeinstallprompt/);
  assert.match(pwa, /navigator\.serviceWorker\.register/);
});
test("app shell caches pages and local-first modules but never caches remote API calls", async () => {
  const sw = await read("sw.js");
  assert.match(sw, /APP_SHELL/);
  assert.match(sw, /local-projects\.mjs/);
  assert.match(sw, /request\.mode==="navigate"/);
  assert.match(sw, /url\.origin!==self\.location\.origin/);
  assert.match(sw, /url\.pathname\.includes\("\/api\/"\)/);
  assert.match(sw, /url\.pathname\.includes\("\/functions\/"\)/);
});
test("PWA status does not claim that cloud-only features work offline", async () => {
  const pwa = await read("pwa.js");
  assert.match(pwa, /تبقى مشاريعك المحلية محفوظة/);
  assert.match(pwa, /تحتاج اتصالاً بالإنترنت/);
  assert.doesNotMatch(pwa, /تعمل جميع وظائف LOVA دون اتصال/);
});
