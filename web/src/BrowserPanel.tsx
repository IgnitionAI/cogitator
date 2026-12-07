import { useEffect, useRef, useState } from "react";
import { api, browserApi, type BrowserProfile, type BrowserTab } from "./api";
import type { AgentPreset } from "./types";
import { ErrorText, Field, Modal } from "./ui";
import { Icon } from "./icons";
import { t } from "./i18n";
import { isCoarsePointer, useHistoryBack } from "./pwa";
import "./browser.css";

function errorText(error: unknown) {
  const text = error instanceof Error ? error.message : String(error);
  if (text === "BROWSER_START_FAILED") return t("browser.startFailed");
  if (text === "BROWSER_RUNNING_LIMIT") return t("browser.limit");
  if (text === "BROWSER_TAKE_CONTROL") return t("browser.takeRequired");
  return t("browser.error", { error: text });
}

export default function Browsers({ compact = false }: { compact?: boolean }) {
  const [profiles, setProfiles] = useState<BrowserProfile[]>([]);
  const [agents, setAgents] = useState<AgentPreset[]>([]);
  const [installed, setInstalled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<BrowserProfile | "new" | null>(null);
  const [selected, setSelected] = useState<BrowserProfile | null>(null);
  const [name, setName] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = () => browserApi.profiles().then((r) => { setProfiles(r.profiles); setInstalled(r.installed); }).catch((e) => setError(errorText(e)));
  useEffect(() => {
    void refresh();
    api.agents().then((r) => setAgents(r.agents)).catch((e) => setError(errorText(e)));
  }, []);

  useHistoryBack(Boolean(selected), () => { setSelected(null); void refresh(); });
  useHistoryBack(Boolean(editing), () => { if (!busy) setEditing(null); });

  async function save() {
    setBusy(true); setError(null);
    try {
      if (editing === "new") await browserApi.create(name, ids);
      else if (editing) await browserApi.update(editing.id, name, ids);
      setEditing(null);
      await refresh();
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  return <section className="browser-profiles">
    {!compact && <><h1>{t("browser.title")}</h1><p>{t("browser.intro")}</p></>}
    <ErrorText error={error} />
    {!installed && <p role="alert">{t("browser.install")} <a href="https://github.com/IgnitionAI/cogitator/blob/dev/docs/browsers.md" target="_blank" rel="noreferrer">{t("browser.guide")}</a></p>}
    {!compact && <button type="button" className="btn btn-primary" onClick={() => { setEditing("new"); setName(""); setIds([]); }}>{t("browser.create")}</button>}
    {!profiles.length && <p>{t(compact ? "browser.noProfiles" : "browser.empty")}</p>}
    <div className="browser-profile-grid">{profiles.map((p) => <article className="browser-profile-card" key={p.id}>
      <h3>{p.name}</h3>
      <p className="muted">{t(p.running ? "browser.running" : "browser.stopped")}</p>
      <p>{p.agentIds.map((id) => agents.find((a) => a.id === id)?.name ?? id).join(", ") || t("browser.none")}</p>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" disabled={!installed} onClick={() => setSelected(p)}>{t("browser.open")}</button>
        {!compact && <button type="button" className="btn" onClick={() => { setEditing(p); setName(p.name); setIds(p.agentIds); }}>{t("browser.edit")}</button>}
        {p.running && <button type="button" className="btn" onClick={() => void browserApi.stop(p.id).then(refresh).catch((e) => setError(errorText(e)))}>{t("browser.stop")}</button>}
      </div>
    </article>)}</div>
    {editing && <Modal title={t(editing === "new" ? "browser.create" : "browser.edit")} onClose={() => { if (!busy) setEditing(null); }}>
      <ErrorText error={error} />
      <Field label={t("browser.name")}><input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></Field>
      <fieldset><legend>{t("browser.agents")}</legend>{agents.map((a) => <label className="browser-agent-option" key={a.id}><input type="checkbox" checked={ids.includes(a.id)} onChange={(e) => setIds(e.target.checked ? [...ids, a.id] : ids.filter((id) => id !== a.id))} />{a.name}</label>)}</fieldset>
      <button type="button" className="btn btn-primary" disabled={busy || !name.trim()} onClick={() => void save()}>{t("browser.save")}</button>
    </Modal>}
    {selected && (
      <div className="browser-overlay" role="dialog" aria-modal="true" aria-label={selected.name}>
        <BrowserView profile={selected} onClose={() => { setSelected(null); void refresh(); }} />
      </div>
    )}
  </section>;
}

export function BrowserView({ profile, onClose }: { profile: BrowserProfile; onClose?: () => void }) {
  const [tabs, setTabs] = useState<BrowserTab[]>([]);
  const [tabId, setTabId] = useState("");
  const [url, setUrl] = useState("");
  const [human, setHuman] = useState(profile.humanControl);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [frame, setFrame] = useState("");
  const [status, setStatus] = useState<"connecting" | "ready" | "disconnected">("connecting");
  const [retry, setRetry] = useState(0);
  const [showTabs, setShowTabs] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [showKbd, setShowKbd] = useState(false);
  const [kbdText, setKbdText] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [tapDot, setTapDot] = useState<{ x: number; y: number; id: number } | null>(null);

  const socket = useRef<WebSocket | null>(null);
  const image = useRef<HTMLImageElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const kbdInput = useRef<HTMLInputElement>(null);
  const queue = useRef<string[]>([]);
  const pending = useRef(false);
  const latestFrame = useRef("");
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const touchState = useRef<{
    moved: boolean;
    startX: number;
    startY: number;
    scrollAcc: number;
    lastScrollAt: number;
    pinchDist: number | null;
  }>({ moved: false, startX: 0, startY: 0, scrollAcc: 0, lastScrollAt: 0, pinchDist: null });

  const applyTabs = (next: BrowserTab[]) => {
    setTabs(next);
    setTabId((current) => next.some((tb) => tb.id === current) ? current : next.at(-1)?.id ?? "");
  };

  useEffect(() => {
    let live = true;
    const refresh = () => browserApi.tabs(profile.id).then((r) => { if (live) applyTabs(r.tabs); }).catch((e) => { if (live) setError(errorText(e)); });
    void refresh();
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, 2000);
    const onResume = () => {
      if (document.visibilityState === "visible") {
        void refresh();
        if (!socket.current || socket.current.readyState !== WebSocket.OPEN) setRetry((r) => r + 1);
      }
    };
    const onOnline = () => { void refresh(); setRetry((r) => r + 1); };
    document.addEventListener("visibilitychange", onResume);
    window.addEventListener("online", onOnline);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onResume);
      window.removeEventListener("online", onOnline);
    };
  }, [profile.id]);

  const tabUrlsKey = tabs.map((tb) => tb.url).join("\n");
  useEffect(() => { setUrl(tabs.find((tb) => tb.id === tabId)?.url ?? ""); }, [tabId, tabUrlsKey]);

  useEffect(() => {
    if (!tabId) return;
    setFrame(""); setStatus("connecting"); queue.current = []; pending.current = false;
    const ws = new WebSocket(`${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}/api/browser/view/${profile.id}/${tabId}`);
    socket.current = ws;
    ws.binaryType = "blob";
    const drain = () => {
      if (!pending.current && queue.current.length && ws.readyState === WebSocket.OPEN) {
        pending.current = true;
        ws.send(queue.current.shift()!);
      }
    };
    ws.onmessage = (e) => {
      if (e.data instanceof Blob) {
        const next = URL.createObjectURL(e.data);
        if (latestFrame.current) URL.revokeObjectURL(latestFrame.current);
        latestFrame.current = next;
        setFrame(next);
        setStatus("ready");
        return;
      }
      try {
        const data = JSON.parse(String(e.data));
        if (data.type === "state") setHuman(data.humanControl);
        if (data.type === "ack" || data.type === "error") {
          pending.current = false;
          if (data.type === "error") { queue.current = []; setError(errorText(data.error)); }
          drain();
        }
      } catch { /* Ignore malformed transport frames. */ }
    };
    ws.onclose = () => { setStatus("disconnected"); queue.current = []; pending.current = false; };
    ws.onerror = () => setStatus("disconnected");
    return () => {
      ws.onclose = null; ws.onmessage = null; ws.onerror = null; ws.close();
      if (latestFrame.current) URL.revokeObjectURL(latestFrame.current);
      latestFrame.current = "";
      socket.current = null;
    };
  }, [profile.id, tabId, retry]);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.activeElement !== surface.current) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function send(command: Record<string, unknown>) {
    if (!human || socket.current?.readyState !== WebSocket.OPEN) return;
    const msg = JSON.stringify(command);
    if (pending.current) { if (queue.current.length < 100) queue.current.push(msg); return; }
    pending.current = true;
    socket.current.send(msg);
  }

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(true); setError(null);
    try {
      const result = await browserApi.action(profile.id, { action, ...(tabId ? { tabId } : {}), ...extra });
      applyTabs(result.tabs);
      if (action === "open") setTabId(result.tabs.at(-1)?.id ?? "");
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function control() {
    setBusy(true); setError(null);
    try {
      const r = await browserApi.control(profile.id, !human);
      setHuman(r.humanControl);
      queue.current = [];
      if (!r.humanControl) setShowKbd(false);
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  const resetZoom = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const sendClickAt = (clientX: number, clientY: number) => {
    if (!human || !image.current) return;
    const r = image.current.getBoundingClientRect();
    const x = (clientX - r.left) / r.width;
    const y = (clientY - r.top) / r.height;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
      send({ action: "click", x, y });
      if (surface.current) {
        const sr = surface.current.getBoundingClientRect();
        const id = Date.now();
        setTapDot({ x: clientX - sr.left, y: clientY - sr.top, id });
        setTimeout(() => setTapDot((cur) => cur?.id === id ? null : cur), 420);
      }
    }
  };

  const submitKbd = () => {
    if (!human) return;
    if (kbdText) {
      send({ action: "type", text: kbdText.slice(0, 16000) });
      setKbdText("");
    } else {
      send({ action: "press", key: "Enter" });
    }
  };

  const pasteIntoRemote = async () => {
    if (!human) return;
    try {
      const text = await navigator.clipboard.readText();
      if (text) send({ action: "type", text: text.slice(0, 16000) });
    } catch {
      setShowKbd(true);
      setTimeout(() => kbdInput.current?.focus(), 0);
    }
  };

  const pinchDist = () => {
    const pts = [...pointers.current.values()];
    if (pts.length < 2) return null;
    return Math.hypot(pts[1]!.x - pts[0]!.x, pts[1]!.y - pts[0]!.y);
  };

  return <div className="browser-view">
    <header className="browser-head">
      {onClose ? (
        <button type="button" className="icon-btn" aria-label={t("common.close")} onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      ) : null}
      <strong className="browser-head-title">{profile.name}</strong>
      <span className={`browser-control-pill${human ? " is-human" : ""}`} role="status">
        <span className="browser-status-full">{t(human ? "browser.human" : "browser.agent")}</span>
        <span className="browser-status-short">{t(human ? "browser.humanShort" : "browser.agentShort")}</span>
      </span>
      <button type="button" className={`btn btn-sm ${human ? "" : "btn-primary"}`} disabled={busy} onClick={() => void control()}>
        <span className="browser-status-full">{t(human ? "browser.release" : "browser.take")}</span>
        <span className="browser-status-short">{t(human ? "browser.releaseShort" : "browser.takeShort")}</span>
      </button>
      <button type="button" className={`icon-btn browser-tabs-toggle${showTabs ? " is-on" : ""}`} aria-expanded={showTabs} aria-label={t("browser.tabs")} onClick={() => setShowTabs((v) => !v)}>
        <span className="browser-tab-count">{tabs.length}</span>
      </button>
      <div className="chat-more">
        <button type="button" className="icon-btn" aria-label={t("common.actions")} aria-expanded={showMore} onClick={() => setShowMore((v) => !v)}>
          <Icon name="more" size={18} />
        </button>
        {showMore ? <>
          <div className="chat-more-scrim" onClick={() => setShowMore(false)} />
          <div className="chat-more-menu" role="menu">
            <button type="button" role="menuitem" disabled={!tabId || !human || busy} onClick={() => { setShowMore(false); void act("back"); }}><Icon name="back" size={15} /> {t("browser.back")}</button>
            <button type="button" role="menuitem" disabled={!tabId || !human || busy} onClick={() => { setShowMore(false); void act("forward"); }}><Icon name="chevron" size={15} /> {t("browser.forward")}</button>
            <button type="button" role="menuitem" disabled={!tabId || !human || busy} onClick={() => { setShowMore(false); void act("reload"); }}><Icon name="refresh" size={15} /> {t("browser.reload")}</button>
            <button type="button" role="menuitem" disabled={!human || busy || !url} onClick={() => { setShowMore(false); void act("open", { url }); }}><Icon name="plus" size={15} /> {t("browser.new")}</button>
            {tabId ? <button type="button" role="menuitem" className="is-danger" disabled={!human || busy} onClick={() => { setShowMore(false); void act("close"); }}><Icon name="close" size={15} /> {t("browser.closeTab")}</button> : null}
          </div>
        </> : null}
      </div>
    </header>

    <ErrorText error={error} />

    <form className="browser-navigation" onSubmit={(e) => { e.preventDefault(); if (human && !busy && url) void act(tabId ? "navigate" : "open", { url }); }}>
      <button type="button" className="icon-btn browser-nav-btn" aria-label={t("browser.back")} title={t("browser.back")} disabled={!tabId || !human || busy} onClick={() => void act("back")}><Icon name="back" size={16} /></button>
      <button type="button" className="icon-btn browser-nav-btn browser-desktop-only" aria-label={t("browser.forward")} title={t("browser.forward")} disabled={!tabId || !human || busy} onClick={() => void act("forward")}><Icon name="chevron" size={16} /></button>
      <button type="button" className="icon-btn browser-nav-btn" aria-label={t("browser.reload")} title={t("browser.reload")} disabled={!tabId || !human || busy} onClick={() => void act("reload")}><Icon name="refresh" size={15} /></button>
      <input
        type="url"
        inputMode="url"
        enterKeyHint="go"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-label={t("browser.url")}
        placeholder={t("browser.urlPlaceholder")}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button type="submit" className="btn btn-sm" disabled={!human || busy || !url}>{t("browser.go")}</button>
      <button type="button" className="btn btn-sm browser-desktop-only" disabled={!human || busy || !url} onClick={() => void act("open", { url })}>{t("browser.new")}</button>
    </form>

    <div className={`browser-tabs${showTabs ? " is-open" : ""}`} role="tablist" aria-label={t("browser.tabs")}>
      {tabs.map((tab) => (
        <button type="button" className="btn btn-sm" role="tab" aria-selected={tab.id === tabId} key={tab.id} onClick={() => { setTabId(tab.id); setShowTabs(false); }}>
          {tab.title || t("browser.untitled")}
        </button>
      ))}
      {tabId && <button type="button" className="btn btn-sm" disabled={!human || busy} onClick={() => void act("close")}>{t("browser.closeTab")}</button>}
    </div>

    {!tabId ? <p className="browser-empty-tab muted">{t("browser.noTab")}</p> : <>
      {status !== "ready" && (
        <div className="browser-conn-bar" role="status">
          <span>{t(status === "connecting" ? "browser.connecting" : "browser.disconnected")}</span>
          {status === "disconnected" && <button type="button" className="btn btn-sm" onClick={() => setRetry((r) => r + 1)}>{t("browser.reconnect")}</button>}
        </div>
      )}
      <div
        ref={surface}
        className="browser-surface"
        role="application"
        aria-label={t("browser.view")}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") {
            if (!human) return;
            e.currentTarget.focus({ preventScroll: true });
            sendClickAt(e.clientX, e.clientY);
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 1) {
            touchState.current = { moved: false, startX: e.clientX, startY: e.clientY, scrollAcc: 0, lastScrollAt: 0, pinchDist: null };
          } else {
            touchState.current.moved = true;
            touchState.current.pinchDist = pinchDist();
          }
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") return;
          const prev = pointers.current.get(e.pointerId);
          if (!prev) return;
          const curr = { x: e.clientX, y: e.clientY };
          pointers.current.set(e.pointerId, curr);
          if (pointers.current.size >= 2) {
            const dist = pinchDist();
            const prevDist = touchState.current.pinchDist;
            if (dist && prevDist && prevDist > 4) {
              setZoom((z) => {
                const next = Math.min(3.5, Math.max(1, z * (dist / prevDist)));
                if (next <= 1.02) { setPan({ x: 0, y: 0 }); return 1; }
                return next;
              });
            }
            touchState.current.pinchDist = dist;
            touchState.current.moved = true;
            return;
          }
          const dx = curr.x - prev.x;
          const dy = curr.y - prev.y;
          if (!touchState.current.moved && Math.hypot(curr.x - touchState.current.startX, curr.y - touchState.current.startY) < 8) return;
          touchState.current.moved = true;
          if (zoom > 1) {
            setPan((p) => {
              const limitX = (surface.current?.clientWidth ?? 360) * (zoom - 1) * 0.6;
              const limitY = (surface.current?.clientHeight ?? 480) * (zoom - 1) * 0.6;
              return { x: Math.max(-limitX, Math.min(limitX, p.x + dx)), y: Math.max(-limitY, Math.min(limitY, p.y + dy)) };
            });
          } else if (human) {
            touchState.current.scrollAcc += -dy * 2.2;
            const now = Date.now();
            if (Math.abs(touchState.current.scrollAcc) >= 24 && now - touchState.current.lastScrollAt >= 65) {
              const delta = Math.max(-1200, Math.min(1200, Math.round(touchState.current.scrollAcc)));
              touchState.current.scrollAcc = 0;
              touchState.current.lastScrollAt = now;
              send({ action: "scroll", delta });
            }
          }
        }}
        onPointerUp={(e) => {
          if (e.pointerType === "mouse") return;
          const wasSingle = pointers.current.size === 1;
          pointers.current.delete(e.pointerId);
          if (pointers.current.size < 2) touchState.current.pinchDist = null;
          if (wasSingle && !touchState.current.moved) {
            sendClickAt(e.clientX, e.clientY);
          } else if (wasSingle && zoom === 1 && human && Math.abs(touchState.current.scrollAcc) >= 12) {
            send({ action: "scroll", delta: Math.max(-1200, Math.min(1200, Math.round(touchState.current.scrollAcc))) });
            touchState.current.scrollAcc = 0;
          }
        }}
        onPointerCancel={(e) => { pointers.current.delete(e.pointerId); }}
        onWheel={(e) => { if (human) { e.preventDefault(); send({ action: "scroll", delta: Math.max(-2000, Math.min(2000, e.deltaY)) }); } }}
        onPaste={(e) => { e.preventDefault(); send({ action: "type", text: e.clipboardData.getData("text").slice(0, 16000) }); }}
        onKeyDown={(e) => {
          if (!human) return;
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v") return;
          e.preventDefault();
          if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) send({ action: "type", text: e.key });
          else if (!["Meta", "Control", "Alt", "Shift"].includes(e.key)) send({ action: "press", key: [e.ctrlKey || e.metaKey ? "Control" : "", e.altKey ? "Alt" : "", e.shiftKey ? "Shift" : "", e.key === " " ? "Space" : e.key].filter(Boolean).join("+") });
        }}
      >
        {frame && (
          <img
            ref={image}
            src={frame}
            alt={t("browser.view")}
            draggable={false}
            style={zoom > 1 ? { transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` } : undefined}
          />
        )}
        {tapDot ? <span className="browser-tap-dot" style={{ left: tapDot.x, top: tapDot.y }} aria-hidden="true" /> : null}
        {zoom > 1 ? (
          <button type="button" className="btn btn-sm browser-zoom-reset" onClick={resetZoom}>
            {`${Math.round(zoom * 100)}% · ${t("browser.resetZoom")}`}
          </button>
        ) : null}
      </div>

      {showKbd && human ? (
        <div className="browser-kbd-panel">
          <form className="browser-kbd-form" onSubmit={(e) => { e.preventDefault(); submitKbd(); }}>
            <input
              ref={kbdInput}
              type="text"
              value={kbdText}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              placeholder={t("browser.typePlaceholder")}
              aria-label={t("browser.typePlaceholder")}
              onChange={(e) => setKbdText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">{t("browser.sendText")}</button>
          </form>
          <div className="browser-kbd-keys">
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "press", key: "Enter" })}>{t("browser.enter")}</button>
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "press", key: "Backspace" })}>{t("browser.backspace")}</button>
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "press", key: "Tab" })}>{t("browser.tab")}</button>
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "press", key: "Escape" })}>{t("browser.esc")}</button>
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "scroll", delta: -360 })}>↑</button>
            <button type="button" className="btn btn-sm" onClick={() => send({ action: "scroll", delta: 360 })}>↓</button>
            <button type="button" className="btn btn-sm" onClick={() => void pasteIntoRemote()}>{t("browser.paste")}</button>
          </div>
        </div>
      ) : null}

      <div className="browser-foot">
        <p className="muted browser-hint-text">{isCoarsePointer() ? t("browser.touchHint") : t("browser.keyboard")}</p>
        {human ? (
          <div className="browser-foot-actions">
            <button
              type="button"
              className={`btn btn-sm${showKbd ? " btn-primary" : ""}`}
              aria-pressed={showKbd}
              onClick={() => {
                setShowKbd((v) => {
                  const next = !v;
                  if (next) setTimeout(() => kbdInput.current?.focus(), 0);
                  return next;
                });
              }}
            >
              <Icon name="keyboard" size={15} /> {t("browser.keyboardToggle")}
            </button>
            {zoom === 1 ? (
              <>
                <button type="button" className="icon-btn" aria-label={t("browser.scrollUp")} onClick={() => send({ action: "scroll", delta: -400 })}>↑</button>
                <button type="button" className="icon-btn" aria-label={t("browser.scrollDown")} onClick={() => send({ action: "scroll", delta: 400 })}>↓</button>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </>}
  </div>;
}
