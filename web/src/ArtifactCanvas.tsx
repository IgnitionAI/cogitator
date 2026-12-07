import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { artifactsApi, type ArtifactItem } from "./api";
import { t } from "./i18n";
import { Icon } from "./icons";
import { isCoarsePointer, isMobileViewport, useHistoryBack } from "./pwa";

interface Board { title: string; group?: string; width: number; height: number }
interface Placed extends Board { index: number; x: number; y: number }
interface Row { label: string | null; y: number }

const GAP = 80, ROW_GAP = 150, LABEL = 46, PAD = 80;
const FRAME_SANDBOX = "allow-scripts allow-forms allow-popups allow-modals";

/** Disposition : une ligne par groupe (ou tout sur des lignes de 3 sans groupe). */
function layout(boards: Board[]): { placed: Placed[]; rows: Row[]; width: number; height: number } {
  const groups: Array<{ label: string | null; items: Array<Board & { index: number }> }> = [];
  const grouped = boards.some((b) => b.group);
  boards.forEach((board, index) => {
    const label = grouped ? board.group ?? "" : null;
    let group = grouped ? groups.find((g) => g.label === label) : groups.at(-1);
    if (!group || (!grouped && group.items.length >= 3)) { group = { label, items: [] }; groups.push(group); }
    group.items.push({ ...board, index });
  });
  const placed: Placed[] = [], rows: Row[] = [];
  let y = PAD, width = 0;
  for (const group of groups) {
    rows.push({ label: group.label, y });
    let x = PAD;
    const top = y + (group.label ? LABEL + 24 : 0) + 34;
    for (const item of group.items) { placed.push({ ...item, x, y: top }); x += item.width + GAP; }
    width = Math.max(width, x - GAP + PAD);
    y = top + Math.max(...group.items.map((i) => i.height)) + ROW_GAP;
  }
  return { placed, rows, width, height: y - ROW_GAP + PAD };
}

/** Canevas de design : liste tactile sur mobile + canevas zoomable au doigt (pinch/pan) + vue planche avec swipe. */
export function ArtifactCanvas({ artifact, version }: { artifact: ArtifactItem; version: number }) {
  const [boards, setBoards] = useState<Board[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState<"list" | "canvas">(() => (isCoarsePointer() || isMobileViewport() ? "list" : "canvas"));
  const [view, setView] = useState({ x: 0, y: 0, k: 0.2 });
  const [focus, setFocus] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gesture = useRef<{ moved: boolean; pinchDist: number | null; pinchMid: { x: number; y: number } | null; lastTap: number }>({
    moved: false, pinchDist: null, pinchMid: null, lastTap: 0,
  });
  const fittedRef = useRef(false);

  useHistoryBack(focus !== null, () => setFocus(null));

  useEffect(() => {
    let live = true;
    fittedRef.current = false;
    setBoards(null); setFailed(false); setFocus(null);
    fetch(artifactsApi.rawUrl(artifact.id, version), { credentials: "same-origin" })
      .then((r) => r.ok ? r.json() : Promise.reject(new Error(String(r.status))))
      .then((doc: { boards: Array<Board & { html?: string }> }) => { if (live) setBoards(doc.boards.map(({ title, group, width, height }) => ({ title, group, width: width ?? 1280, height: height ?? 800 }))); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [artifact.id, version]);

  const plan = useMemo(() => layout(boards ?? []), [boards]);

  const fit = useCallback(() => {
    const el = stage.current;
    if (!el || !plan.width || !el.clientWidth || !el.clientHeight) return;
    const k = Math.min(el.clientWidth / plan.width, el.clientHeight / plan.height, 1);
    setView({ k, x: (el.clientWidth - plan.width * k) / 2, y: (el.clientHeight - plan.height * k) / 2 });
    fittedRef.current = true;
  }, [plan]);

  useEffect(() => {
    if (mode !== "canvas" || focus !== null) return;
    fit();
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { if (!fittedRef.current) fit(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit, mode, focus]);

  const zoomAt = useCallback((factor: number, cx?: number, cy?: number) => {
    setView((v) => {
      const el = stage.current;
      const px = cx ?? (el ? el.clientWidth / 2 : 0), py = cy ?? (el ? el.clientHeight / 2 : 0);
      const k = Math.min(2.5, Math.max(0.04, v.k * factor));
      return { k, x: px - ((px - v.x) / v.k) * k, y: py - ((py - v.y) / v.k) * k };
    });
  }, []);

  // Molette : zoom avec Ctrl/⌘ (ou pincement trackpad), sinon déplacement.
  useEffect(() => {
    const el = stage.current;
    if (!el || focus !== null || mode !== "canvas") return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) {
        const rect = el.getBoundingClientRect();
        zoomAt(Math.exp(-event.deltaY * 0.01), event.clientX - rect.left, event.clientY - rect.top);
      } else setView((v) => ({ ...v, x: v.x - event.deltaX, y: v.y - event.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, focus, boards, mode]);

  useEffect(() => {
    if (focus === null || !boards) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocus(null);
      if (event.key === "ArrowRight") setFocus((f) => f === null ? f : (f + 1) % boards.length);
      if (event.key === "ArrowLeft") setFocus((f) => f === null ? f : (f - 1 + boards.length) % boards.length);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [focus, boards]);

  if (failed) return <p className="error-text" role="alert">{t("artifact.loadFailed")}</p>;
  if (!boards) return <p className="muted" role="status">{t("common.loading")}</p>;
  const boardUrl = (index: number) => `${artifactsApi.rawUrl(artifact.id, version)}&board=${index}`;

  if (focus !== null) {
    const board = boards[focus]!;
    const prev = () => setFocus((focus - 1 + boards.length) % boards.length);
    const next = () => setFocus((focus + 1) % boards.length);
    return <FocusBoardView
      key={focus}
      board={board}
      index={focus}
      total={boards.length}
      url={boardUrl(focus)}
      onAll={() => setFocus(null)}
      onPrev={prev}
      onNext={next}
    />;
  }

  const modeSwitch = (
    <div className="canvas-mode-switch" role="group" aria-label={t("canvas.tools")}>
      <button type="button" className={mode === "list" ? "is-active" : ""} aria-pressed={mode === "list"} onClick={() => setMode("list")}>{t("canvas.viewList")}</button>
      <button type="button" className={mode === "canvas" ? "is-active" : ""} aria-pressed={mode === "canvas"} onClick={() => { fittedRef.current = false; setMode("canvas"); }}>{t("canvas.viewCanvas")}</button>
    </div>
  );

  if (mode === "list") {
    const groups: Array<{ label: string | null; items: Array<Board & { index: number }> }> = [];
    const grouped = boards.some((b) => b.group);
    boards.forEach((b, index) => {
      const label = grouped ? b.group ?? "" : null;
      let g = groups.find((x) => x.label === label);
      if (!g) { g = { label, items: [] }; groups.push(g); }
      g.items.push({ ...b, index });
    });
    return <div className="canvas-list-wrap">
      <div className="canvas-list-bar">
        <span className="muted">{t("canvas.boards", { count: boards.length }).replace("…", "")}</span>
        {modeSwitch}
      </div>
      <div className="canvas-list-scroll">
        {groups.map((g, gi) => (
          <section key={gi} className="canvas-list-group">
            {g.label ? <h3 className="canvas-list-heading">{g.label}</h3> : null}
            <div className="canvas-card-grid">
              {g.items.map((board) => {
                const thumbScale = Math.min(310 / board.width, 196 / board.height);
                return <button key={board.index} type="button" className="canvas-card" onClick={() => setFocus(board.index)}>
                  <div className="canvas-card-thumb">
                    <div className="canvas-card-frame" style={{ width: Math.round(board.width * thumbScale), height: Math.round(board.height * thumbScale) }}>
                      <iframe title={board.title} src={boardUrl(board.index)} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" loading="lazy" tabIndex={-1}
                        style={{ width: board.width, height: board.height, transform: `scale(${thumbScale})` }} />
                    </div>
                  </div>
                  <div className="canvas-card-meta">
                    <strong>{board.title}</strong>
                    <span className="muted">{`${board.width}×${board.height}`}</span>
                  </div>
                </button>;
              })}
            </div>
          </section>
        ))}
      </div>
    </div>;
  }

  const pinchInfo = () => {
    const pts = [...pointers.current.values()];
    if (pts.length < 2) return null;
    const [a, b] = [pts[0]!, pts[1]!];
    return { dist: Math.hypot(b.x - a.x, b.y - a.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  };

  return <div className="canvas-wrap">
    <div
      ref={stage}
      className="canvas-stage"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 1) {
          gesture.current.moved = false;
          gesture.current.pinchDist = null;
          gesture.current.pinchMid = null;
        } else {
          gesture.current.moved = true;
          const p = pinchInfo();
          gesture.current.pinchDist = p?.dist ?? null;
          gesture.current.pinchMid = p?.mid ?? null;
        }
      }}
      onPointerMove={(e) => {
        const prev = pointers.current.get(e.pointerId);
        if (!prev) return;
        const curr = { x: e.clientX, y: e.clientY };
        pointers.current.set(e.pointerId, curr);
        if (pointers.current.size >= 2) {
          const p = pinchInfo();
          const prevDist = gesture.current.pinchDist;
          const prevMid = gesture.current.pinchMid;
          if (p && prevDist && prevDist > 4 && prevMid && stage.current) {
            const rect = stage.current.getBoundingClientRect();
            const factor = p.dist / prevDist;
            const mx = p.mid.x - rect.left;
            const my = p.mid.y - rect.top;
            const panX = p.mid.x - prevMid.x;
            const panY = p.mid.y - prevMid.y;
            setView((v) => {
              const k = Math.min(2.5, Math.max(0.04, v.k * factor));
              return { k, x: mx - ((mx - v.x) / v.k) * k + panX, y: my - ((my - v.y) / v.k) * k + panY };
            });
          }
          gesture.current.pinchDist = p?.dist ?? null;
          gesture.current.pinchMid = p?.mid ?? null;
          gesture.current.moved = true;
          return;
        }
        const dx = curr.x - prev.x, dy = curr.y - prev.y;
        if (!gesture.current.moved && Math.hypot(dx, dy) < 6) return;
        gesture.current.moved = true;
        setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      }}
      onPointerUp={(e) => {
        const wasSingle = pointers.current.size === 1;
        pointers.current.delete(e.pointerId);
        if (pointers.current.size < 2) {
          gesture.current.pinchDist = null;
          gesture.current.pinchMid = null;
        }
        if (!wasSingle || gesture.current.moved) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = (e.clientX - rect.left - view.x) / view.k, cy = (e.clientY - rect.top - view.y) / view.k;
        const hit = plan.placed.find((b) => cx >= b.x && cx <= b.x + b.width && cy >= b.y - 34 && cy <= b.y + b.height);
        if (hit) { setFocus(hit.index); return; }
        const now = Date.now();
        if (now - gesture.current.lastTap < 300) {
          zoomAt(1.6, e.clientX - rect.left, e.clientY - rect.top);
          gesture.current.lastTap = 0;
        } else gesture.current.lastTap = now;
      }}
      onPointerCancel={(e) => { pointers.current.delete(e.pointerId); }}
    >
      <div className="canvas-world" style={{ width: plan.width, height: plan.height, transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
        {plan.rows.map((row, i) => row.label ? <div key={i} className="canvas-row-label" style={{ top: row.y, left: PAD }}>{row.label}</div> : null)}
        {plan.placed.map((board) => <div key={board.index} className="canvas-board" style={{ left: board.x, top: board.y, width: board.width, height: board.height }}>
          <div className="canvas-board-name">{board.title}</div>
          <iframe title={board.title} src={boardUrl(board.index)} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" loading="lazy" tabIndex={-1} />
        </div>)}
      </div>
    </div>
    <div className="canvas-tools" role="toolbar" aria-label={t("canvas.tools")}>
      {modeSwitch}
      <button type="button" className="icon-btn" aria-label={t("canvas.zoomOut")} onClick={() => zoomAt(1 / 1.25)}>−</button>
      <span className="canvas-zoom">{`${Math.round(view.k * 100)} %`}</span>
      <button type="button" className="icon-btn" aria-label={t("canvas.zoomIn")} onClick={() => zoomAt(1.25)}>+</button>
      <button type="button" className="btn btn-sm" onClick={fit}>{t("canvas.fit")}</button>
      <label className="canvas-jump"><span className="sr-only">{t("canvas.open")}</span>
        <select value="" onChange={(e) => { if (e.target.value) setFocus(Number(e.target.value)); }}>
          <option value="">{t("canvas.boards", { count: boards.length })}</option>
          {boards.map((b, i) => <option key={i} value={i}>{b.group ? `${b.group} · ${b.title}` : b.title}</option>)}
        </select>
      </label>
    </div>
    <p className="canvas-hint muted">{t("canvas.hint")}</p>
  </div>;
}

/** Une planche en grand, avec zoom ajustable, navigation suivant/précédent et swipe tactile sur la barre. */
function FocusBoardView(props: {
  board: Board;
  index: number;
  total: number;
  url: string;
  onAll: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const { board, index, total, url } = props;
  const box = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [fitScale, setFitScale] = useState(1);
  const [zoomMode, setZoomMode] = useState<"fit" | "100" | "custom">("fit");
  const [customScale, setCustomScale] = useState(1);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const update = () => {
      const pad = window.innerWidth <= 768 ? 16 : 24;
      setFitScale(Math.min(1, Math.max(0.15, (el.clientWidth - pad) / board.width), Math.max(0.15, (el.clientHeight - pad) / board.height)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [board.width, board.height]);

  const k = zoomMode === "fit" ? fitScale : zoomMode === "100" ? 1 : customScale;
  const stepZoom = (factor: number) => {
    const next = Math.min(2, Math.max(fitScale, k * factor));
    setCustomScale(next);
    setZoomMode("custom");
  };

  return <div className="canvas-focus">
    <div
      className="canvas-bar"
      onPointerDown={(e) => { if (e.pointerType === "touch") swipeStart.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = swipeStart.current; swipeStart.current = null;
        if (!s || total < 2) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0) props.onNext(); else props.onPrev();
        }
      }}
    >
      <button type="button" className="btn btn-sm" onClick={props.onAll}><Icon name="board" size={14} /> <span className="canvas-all-label">{t("canvas.all")}</span></button>
      {total > 1 ? <button type="button" className="icon-btn" aria-label={t("canvas.previous")} onClick={props.onPrev}><Icon name="back" size={15} /></button> : null}
      <span className="canvas-bar-title">
        <span className="canvas-bar-name">{board.title}</span>
        <span className="muted">{`${index + 1}/${total}`}</span>
      </span>
      {total > 1 ? <button type="button" className="icon-btn canvas-next" aria-label={t("canvas.next")} onClick={props.onNext}><Icon name="back" size={15} /></button> : null}
      <div className="canvas-focus-zoom">
        <button type="button" className="icon-btn" aria-label={t("canvas.zoomOut")} onClick={() => stepZoom(1 / 1.25)}>−</button>
        <button type="button" className="btn btn-sm" aria-pressed={zoomMode !== "fit"} onClick={() => setZoomMode((m) => m === "fit" ? "100" : "fit")}>
          {zoomMode === "fit" ? `${Math.round(k * 100)}%` : t("canvas.fitBoard")}
        </button>
        <button type="button" className="icon-btn" aria-label={t("canvas.zoomIn")} onClick={() => stepZoom(1.25)}>+</button>
      </div>
      <a className="btn btn-sm canvas-open-tab" href={url} target="_blank" rel="noreferrer" aria-label={t("artifact.newTab")} title={t("artifact.newTab")}>
        <Icon name="external" size={14} />
      </a>
    </div>
    <div ref={box} className={`canvas-focus-box${zoomMode !== "fit" ? " is-actual" : ""}`}>
      <div className="canvas-focus-size" style={{ width: board.width * k, height: board.height * k }}>
        <iframe title={board.title} src={url} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" style={{ width: board.width, height: board.height, transform: `scale(${k})` }} />
      </div>
    </div>
  </div>;
}
