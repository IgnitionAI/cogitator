/** Mode « chat seul » du hub : masque la navigation, les agents et les fils (préférence locale au navigateur). */
export const HUB_FOCUS_KEY = "cogitator.hub.focus";

type PrefStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStore(): PrefStore | null {
  try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; }
}

export function readHubFocus(store: PrefStore | null = defaultStore()): boolean {
  try { return store?.getItem(HUB_FOCUS_KEY) === "1"; } catch { return false; }
}

export function writeHubFocus(on: boolean, store: PrefStore | null = defaultStore()): void {
  try {
    if (on) store?.setItem(HUB_FOCUS_KEY, "1");
    else store?.removeItem(HUB_FOCUS_KEY);
  } catch { /* préférence locale facultative */ }
}

/** Raccourci ⌘\ (macOS) ou Ctrl+\ : bascule le mode chat seul. */
export function isHubFocusShortcut(event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">): boolean {
  return (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key === "\\";
}
