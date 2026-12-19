import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");

test("LOVA remains installable as a standalone online app with local project storage", async () => {
  const manifest = JSON.parse(await read("manifest.webmanifest"));
  const html = await read("index.html");
  const pwa = await read("pwa.js");
  assert.equal(manifest.display, "standalone");
  assert.match(manifest.start_url, /index\.html/);
  assert.match(manifest.description, /يتطلب اتصالاً دائماً بالإنترنت/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(pwa, /beforeinstallprompt/);
  assert.doesNotMatch(pwa, /serviceWorker\.register/);
});

test("app does not cache pages or assets for offline use and retires legacy workers", async () => {
  const sw = await read("sw.js");
  const pwa = await read("pwa.js");
  assert.match(sw, /self\.registration\.unregister/);
  assert.match(sw, /Intentionally no fetch handler/);
  assert.doesNotMatch(sw, /APP_SHELL|addEventListener\("fetch"/);
  assert.match(pwa, /getRegistrations\(\)/);
  assert.match(pwa, /caches\.delete/);
});

test("PWA status clearly requires internet while projects remain device-local", async () => {
  const pwa = await read("pwa.js");
  assert.match(pwa, /تتطلب LOVA اتصالاً نشطاً بالإنترنت/);
  assert.match(pwa, /لا يوجد وضع عمل دون اتصال/);
  assert.match(pwa, /تُحفظ مشاريعك محلياً على جهازك/);
  assert.doesNotMatch(pwa, /تبقى مشاريعك المحلية محفوظة؛ افتح الصفحات التي زرتها سابقاً/);
});
