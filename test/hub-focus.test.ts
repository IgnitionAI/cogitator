import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { HUB_FOCUS_KEY, isHubFocusShortcut, readHubFocus, writeHubFocus } from "../web/src/hubFocus.js";
import { hubMessages } from "../web/src/locales/hub.js";

function memoryStore() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}

test("chat-only preference round-trips through local storage and defaults to off", () => {
  const store = memoryStore();
  assert.equal(readHubFocus(store), false);
  writeHubFocus(true, store);
  assert.equal(store.data.get(HUB_FOCUS_KEY), "1");
  assert.equal(readHubFocus(store), true);
  writeHubFocus(false, store);
  assert.equal(store.data.has(HUB_FOCUS_KEY), false);
  assert.equal(readHubFocus(store), false);
});

test("chat-only preference tolerates unavailable or throwing storage", () => {
  assert.equal(readHubFocus(null), false);
  const broken = {
    getItem: () => { throw new Error("denied"); },
    setItem: () => { throw new Error("denied"); },
    removeItem: () => { throw new Error("denied"); },
  };
  assert.equal(readHubFocus(broken), false);
  assert.doesNotThrow(() => writeHubFocus(true, broken));
});

test("Ctrl/⌘ + \\ toggles chat-only; other combinations do not", () => {
  const base = { key: "\\", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false };
  assert.equal(isHubFocusShortcut({ ...base, ctrlKey: true }), true);
  assert.equal(isHubFocusShortcut({ ...base, metaKey: true }), true);
  assert.equal(isHubFocusShortcut(base), false);
  assert.equal(isHubFocusShortcut({ ...base, ctrlKey: true, altKey: true }), false);
  assert.equal(isHubFocusShortcut({ ...base, ctrlKey: true, shiftKey: true }), false);
  assert.equal(isHubFocusShortcut({ ...base, ctrlKey: true, key: "k" }), false);
});

test("chat-only toggle is bilingual and wired in hub, chat header and styles", () => {
  for (const key of ["hub.focusEnter", "hub.focusExit", "hub.focusShortcut"] as const) {
    assert.ok(hubMessages[key].fr && hubMessages[key].en, key);
  }
  assert.notEqual(hubMessages["hub.focusEnter"].fr, hubMessages["hub.focusEnter"].en);
  assert.notEqual(hubMessages["hub.focusExit"].fr, hubMessages["hub.focusExit"].en);
  const hub = readFileSync(new URL("../web/src/Hub.tsx", import.meta.url), "utf8");
  assert.match(hub, /is-focus/);
  assert.match(hub, /focus=\{focusToggle\}/);
  const chat = readFileSync(new URL("../web/src/screens/Conversations.tsx", import.meta.url), "utf8");
  assert.match(chat, /props\.focus\.toggle/);
  const css = readFileSync(new URL("../web/src/hub.css", import.meta.url), "utf8");
  assert.match(css, /\.hub\.is-focus \.hub-agents, \.hub\.is-focus \.hub-threads \{ display: none; \}/);
  assert.match(css, /\.app:has\(\.hub\.is-focus\) \.sidebar \{ display: none; \}/);
});
