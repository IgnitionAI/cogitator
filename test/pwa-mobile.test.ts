import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { openDb } from "../src/db.js";
import { getPaths } from "../src/paths.js";
import { PiPool } from "../src/pool.js";
import { createApp } from "../src/server.js";
import { installViewportVars } from "../web/src/pwa.js";

test("PWA manifest and index.html metadata are valid and point to existing icons", () => {
  const html = readFileSync("web/index.html", "utf8");
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /rel="manifest"\s+href="\/manifest\.webmanifest"/);
  assert.match(html, /apple-mobile-web-app-capable/);
  assert.match(html, /apple-mobile-web-app-status-bar-style/);

  const raw = readFileSync("web/public/manifest.webmanifest", "utf8");
  const manifest = JSON.parse(raw) as {
    name?: string;
    display?: string;
    start_url?: string;
    icons?: Array<{ src: string; sizes: string; type: string }>;
  };
  assert.equal(manifest.name, "Cogitator");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    assert.ok(existsSync(join("web/public", icon.src.replace(/^\//, ""))), `missing icon ${icon.src}`);
  }
});

test("HTTP server serves /manifest.webmanifest with application/manifest+json MIME type", async () => {
  const dir = mkdtempSync(join(tmpdir(), "cogitator-pwa-"));
  const dbPath = join(dir, "cogitator.db");
  const opened = openDb(dbPath);
  const server = createApp({
    db: opened.db,
    dbPath,
    dbVersion: opened.version,
    paths: getPaths({ COGITATOR_HOME: dir }),
    pool: new PiPool({ factory: () => { throw new Error("static manifest must not spawn pi"); } }),
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  try {
    const res = await fetch(`http://127.0.0.1:${port}/manifest.webmanifest`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /application\/manifest\+json/);
    const json = await res.json() as { display?: string };
    assert.equal(json.display, "standalone");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    opened.db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("installViewportVars tracks visualViewport height and toggles kbd-open class", () => {
  const listeners = new Map<string, Set<() => void>>();
  const vvListeners = new Map<string, Set<() => void>>();
  const props = new Map<string, string>();
  const classes = new Set<string>();
  const vv = {
    height: 844,
    addEventListener: (ev: string, fn: () => void) => {
      let set = vvListeners.get(ev);
      if (!set) { set = new Set(); vvListeners.set(ev, set); }
      set.add(fn);
    },
    removeEventListener: (ev: string, fn: () => void) => vvListeners.get(ev)?.delete(fn),
  };
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  (globalThis as unknown as { window: unknown }).window = {
    innerHeight: 844,
    visualViewport: vv,
    addEventListener: (ev: string, fn: () => void) => {
      let set = listeners.get(ev);
      if (!set) { set = new Set(); listeners.set(ev, set); }
      set.add(fn);
    },
    removeEventListener: (ev: string, fn: () => void) => listeners.get(ev)?.delete(fn),
  };
  (globalThis as unknown as { document: unknown }).document = {
    documentElement: {
      style: { setProperty: (k: string, v: string) => props.set(k, v) },
      classList: {
        toggle: (name: string, force?: boolean) => { if (force) classes.add(name); else classes.delete(name); },
      },
    },
  };
  try {
    const cleanup = installViewportVars();
    assert.equal(props.get("--vvh"), "844px");
    assert.equal(classes.has("kbd-open"), false);

    // Virtual keyboard opens and shrinks visualViewport by 300px
    vv.height = 544;
    for (const fn of vvListeners.get("resize") ?? []) fn();
    assert.equal(props.get("--vvh"), "544px");
    assert.equal(classes.has("kbd-open"), true);

    // Virtual keyboard closes
    vv.height = 844;
    for (const fn of vvListeners.get("resize") ?? []) fn();
    assert.equal(props.get("--vvh"), "844px");
    assert.equal(classes.has("kbd-open"), false);

    cleanup();
    assert.equal(vvListeners.get("resize")?.size ?? 0, 0);
  } finally {
    (globalThis as unknown as { window: unknown }).window = prevWin;
    (globalThis as unknown as { document: unknown }).document = prevDoc;
  }
});
