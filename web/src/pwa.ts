import { useEffect, useRef, useState } from "react";

/** Detects touch-primary devices (phones/tablets) safely in browser and test sandboxes. */
export function isCoarsePointer(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
}

/** Detects narrow mobile viewports safely. */
export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && window.innerWidth <= 768;
}

/**
 * Keeps CSS `--vvh` synced with `visualViewport.height` so fixed/flex shells
 * stay above the virtual keyboard on iOS & Android standalone PWAs.
 * Also toggles `html.kbd-open` while a software keyboard shrinks the viewport.
 */
export function installViewportVars(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};
  const root = document.documentElement;
  let baseline = window.innerHeight;
  const sync = () => {
    const vv = window.visualViewport;
    const height = vv ? Math.round(vv.height) : window.innerHeight;
    if (window.innerHeight > baseline || !vv || Math.abs(vv.height - window.innerHeight) < 40) {
      baseline = Math.max(window.innerHeight, height);
    }
    root.style.setProperty("--vvh", `${height}px`);
    const kbd = Boolean(vv && baseline - vv.height > 120);
    root.classList.toggle("kbd-open", kbd);
  };
  sync();
  const vv = window.visualViewport;
  vv?.addEventListener("resize", sync);
  vv?.addEventListener("scroll", sync);
  window.addEventListener("resize", sync);
  window.addEventListener("orientationchange", sync);
  return () => {
    vv?.removeEventListener("resize", sync);
    vv?.removeEventListener("scroll", sync);
    window.removeEventListener("resize", sync);
    window.removeEventListener("orientationchange", sync);
  };
}

/** Tracks browser online/offline state for mobile PWA feedback. */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEffect(() => {
    if (typeof window === "undefined") return;
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);
  return online;
}

let historySeq = 0;

/**
 * Pushes a lightweight browser history entry while `active` is true so that
 * hardware Back (Android PWA) or swipe-back (iOS) closes the subview/overlay
 * instead of exiting the standalone PWA.
 */
export function useHistoryBack(active: boolean, onBack: () => void): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!active || typeof window === "undefined" || !window.history?.pushState) return;
    const token = `cog-${++historySeq}`;
    let closedByPop = false;
    try {
      window.history.pushState({ ...(window.history.state && typeof window.history.state === "object" ? window.history.state : {}), __cogToken: token }, "");
    } catch {
      return;
    }
    const onPop = () => {
      if (window.history.state?.__cogToken === token) return;
      closedByPop = true;
      onBackRef.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (!closedByPop && window.history.state?.__cogToken === token) {
        try { window.history.back(); } catch { /* ignore history race */ }
      }
    };
  }, [active]);
}
