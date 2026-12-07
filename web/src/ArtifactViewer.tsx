import { useEffect, useState } from "react";
import { artifactsApi, type ArtifactItem } from "./api";
import { formatDate, formatNumber, t } from "./i18n";
import { Icon } from "./icons";
import { Markdown } from "./markdown";
import { ArtifactCanvas } from "./ArtifactCanvas";
import { Field, Modal } from "./ui";
import { useHistoryBack } from "./pwa";

/** Sandbox iframe : scripts autorisés, mais origine opaque (pas de cookies ni d'accès à l'API). */
const FRAME_SANDBOX = "allow-scripts allow-forms allow-popups allow-modals allow-downloads";

function parseCsvRows(text: string, limit = 500): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length && rows.length <= limit; i++) {
    const c = text[i]!;
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c; continue; }
    if (c === '"') quoted = true;
    else if (c === "," || c === ";") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(field); field = ""; if (row.some((v) => v)) rows.push(row); row = []; }
    else field += c;
  }
  row.push(field); if (row.some((v) => v)) rows.push(row);
  return rows;
}

/** Corps d'un artifact selon son type ; le texte est chargé seulement quand il faut le mettre en forme. */
export function ArtifactBody({ artifact, version }: { artifact: ArtifactItem; version: number }) {
  const url = artifactsApi.rawUrl(artifact.id, version);
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const needsText = artifact.kind === "markdown" || artifact.kind === "table" || artifact.kind === "code";
  useEffect(() => {
    if (!needsText) return;
    let live = true;
    setText(null); setFailed(false);
    fetch(url, { credentials: "same-origin" }).then((r) => r.ok ? r.text() : Promise.reject(new Error(String(r.status))))
      .then((value) => { if (live) setText(value); }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [url, needsText]);

  if (artifact.kind === "canvas") return <ArtifactCanvas artifact={artifact} version={version} />;
  if (artifact.kind === "html") return <iframe className="artifact-frame" title={t("artifact.frame", { title: artifact.title })} src={url} sandbox={FRAME_SANDBOX} referrerPolicy="no-referrer" />;
  if (artifact.kind === "image") return <div className="artifact-image"><img src={url} alt={artifact.title} /></div>;
  if (artifact.kind === "pdf") {
    return <div className="artifact-pdf">
      <Icon name="files" size={28} />
      <p className="muted">{t("artifact.pdfHint")}</p>
      <div className="toolbar">
        <a className="btn btn-primary" href={artifactsApi.rawUrl(artifact.id, version, true)} download><Icon name="download" size={14} /> {t("artifact.download")}</a>
        <a className="btn" href={url} target="_blank" rel="noreferrer">{t("artifact.newTab")} <Icon name="external" size={14} /></a>
      </div>
    </div>;
  }
  if (failed) return <p className="error-text" role="alert">{t("artifact.loadFailed")}</p>;
  if (text === null) return <p className="muted" role="status">{t("common.loading")}</p>;
  if (artifact.kind === "markdown") return <div className="artifact-doc"><Markdown text={text} /></div>;
  if (artifact.kind === "table") {
    const rows = parseCsvRows(text);
    const [head, ...body] = rows;
    return <div className="artifact-table" role="region" tabIndex={0} aria-label={artifact.title}>
      <p className="muted">{t("artifact.rows", { count: formatNumber(body.length) })}</p>
      <table className="md-table"><thead><tr>{(head ?? []).map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{body.map((row, r) => <tr key={r}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>)}</tbody></table>
    </div>;
  }
  return <pre className="artifact-code" tabIndex={0}>{text}</pre>;
}

/** En-tête + actions + contenu. `compact` : version panneau latéral du fil. */
export function ArtifactViewer(props: {
  artifact: ArtifactItem;
  agentName?: string;
  compact?: boolean;
  onBack?: () => void;
  onExpand?: () => void;
  onThread?: () => void;
  onChanged?: (artifact: ArtifactItem | null) => void;
}) {
  const { artifact } = props;
  const latest = artifact.versions.at(-1)?.n ?? 1;
  const [version, setVersion] = useState(latest);
  const [immersive, setImmersive] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameDraft, setRenameDraft] = useState(artifact.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setVersion(latest); setRenameDraft(artifact.title); }, [artifact.id, artifact.title, latest]);
  useEffect(() => {
    if (!immersive) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setImmersive(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [immersive]);
  useHistoryBack(immersive, () => setImmersive(false));
  const current = artifact.versions.find((v) => v.n === version);

  const submitRename = async () => {
    const title = renameDraft.trim();
    if (!title || title === artifact.title || busy) { setRenaming(false); return; }
    setBusy(true);
    try {
      const r = await artifactsApi.rename(artifact.id, title);
      props.onChanged?.(r.artifact);
      setRenaming(false);
    } finally { setBusy(false); }
  };

  const submitDelete = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await artifactsApi.remove(artifact.id);
      setConfirmDelete(false);
      props.onChanged?.(null);
    } finally { setBusy(false); }
  };

  return <section className={`artifact-viewer${props.compact ? " is-compact" : ""}${immersive ? " is-immersive" : ""}`} aria-label={artifact.title}>
    {immersive ? (
      <button type="button" className="btn btn-sm artifact-exit-immersive" aria-label={t("common.exitFullscreen")} onClick={() => setImmersive(false)}>
        <Icon name="minimize" size={14} /> <span>{t("common.exitFullscreen")}</span>
      </button>
    ) : (
      <header className="artifact-head">
        {props.onBack ? (
          <button type="button" className="icon-btn artifact-head-back" aria-label={t("artifact.back")} onClick={props.onBack}>
            <Icon name="back" size={18} />
          </button>
        ) : null}
        <div className="artifact-head-text">
          <h2>{artifact.title}</h2>
          <p className="muted">
            {t(`artifact.kind.${artifact.kind}`)}{props.agentName ? ` · ${t("artifact.by", { name: props.agentName })}` : ""}
            {current?.note ? ` · ${current.note}` : ""}
          </p>
        </div>
        {artifact.versions.length > 1 ? <label className="artifact-version">
          <span className="sr-only">{t("artifact.version")}</span>
          <select value={version} onChange={(e) => setVersion(Number(e.target.value))}>
            {[...artifact.versions].reverse().map((v) => <option key={v.n} value={v.n}>{t("artifact.versionOption", { n: formatNumber(v.n), date: formatDate(v.created_at, { dateStyle: "short", timeStyle: "short" }) })}</option>)}
          </select>
        </label> : null}
        <div className="artifact-actions">
          {props.compact && props.onExpand ? <button type="button" className="btn btn-sm" onClick={props.onExpand}>{t("artifact.expand")}</button> : null}
          <button type="button" className="icon-btn artifact-immersive-btn" aria-label={t("common.fullscreen")} title={t("common.fullscreen")} onClick={() => setImmersive(true)}>
            <Icon name="maximize" size={16} />
          </button>
          <a className="btn btn-sm artifact-desktop-action" href={artifactsApi.rawUrl(artifact.id, version)} target="_blank" rel="noreferrer">{t("artifact.newTab")} <span aria-hidden="true">↗</span></a>
          <a className="btn btn-sm artifact-desktop-action" href={artifactsApi.rawUrl(artifact.id, version, true)} download>{t("artifact.download")}</a>
          {!props.compact ? <>
            {props.onThread && artifact.conversation_id ? <button type="button" className="btn btn-sm artifact-desktop-action" onClick={props.onThread}>{t("artifact.thread")}</button> : null}
            <button type="button" className="btn btn-sm artifact-desktop-action" onClick={() => { setRenameDraft(artifact.title); setRenaming(true); }}>{t("artifact.rename")}</button>
            <button type="button" className="btn btn-sm btn-danger artifact-desktop-action" onClick={() => setConfirmDelete(true)}>{t("artifact.delete")}</button>
          </> : null}
          <div className="chat-more artifact-mobile-more">
            <button type="button" className="icon-btn" aria-label={t("common.actions")} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              <Icon name="more" size={18} />
            </button>
            {menuOpen ? <>
              <div className="chat-more-scrim" onClick={() => setMenuOpen(false)} />
              <div className="chat-more-menu" role="menu">
                <a role="menuitem" className="menu-link-item" href={artifactsApi.rawUrl(artifact.id, version, true)} download onClick={() => setMenuOpen(false)}>
                  <Icon name="download" size={15} /> {t("artifact.download")}
                </a>
                <a role="menuitem" className="menu-link-item" href={artifactsApi.rawUrl(artifact.id, version)} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
                  <Icon name="external" size={15} /> {t("artifact.newTab")}
                </a>
                {!props.compact && props.onThread && artifact.conversation_id ? (
                  <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); props.onThread!(); }}>
                    <Icon name="chat" size={15} /> {t("artifact.thread")}
                  </button>
                ) : null}
                {!props.compact ? <>
                  <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setRenameDraft(artifact.title); setRenaming(true); }}>
                    <Icon name="feed" size={15} /> {t("artifact.rename")}
                  </button>
                  <button type="button" role="menuitem" className="is-danger" onClick={() => { setMenuOpen(false); setConfirmDelete(true); }}>
                    <Icon name="trash" size={15} /> {t("artifact.delete")}
                  </button>
                </> : null}
              </div>
            </> : null}
          </div>
        </div>
      </header>
    )}
    <div className="artifact-body"><ArtifactBody artifact={artifact} version={version} /></div>
    {renaming ? (
      <Modal title={t("artifact.rename")} onClose={() => { if (!busy) setRenaming(false); }}>
        <form onSubmit={(e) => { e.preventDefault(); void submitRename(); }}>
          <Field label={t("artifact.renamePrompt")}>
            <input value={renameDraft} onChange={(e) => setRenameDraft(e.target.value)} autoFocus />
          </Field>
          <div className="toolbar">
            <button type="button" className="btn" disabled={busy} onClick={() => setRenaming(false)}>{t("common.cancel")}</button>
            <button type="submit" className="btn btn-primary" disabled={busy || !renameDraft.trim()}>{t("common.save")}</button>
          </div>
        </form>
      </Modal>
    ) : null}
    {confirmDelete ? (
      <Modal title={t("artifact.delete")} onClose={() => { if (!busy) setConfirmDelete(false); }}>
        <p>{t("artifact.deleteConfirm", { title: artifact.title })}</p>
        <div className="toolbar">
          <button type="button" className="btn" disabled={busy} onClick={() => setConfirmDelete(false)}>{t("common.cancel")}</button>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void submitDelete()}>{t("artifact.delete")}</button>
        </div>
      </Modal>
    ) : null}
  </section>;
}
