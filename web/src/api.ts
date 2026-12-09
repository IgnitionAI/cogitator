import type { GitHubConnectionState, PackageCard, PackageOperation, PackageState } from "./types";
import { recheckAccess } from "./auth-api";
import { t } from "./i18n";
import { authMessages } from "./locales/auth";
import type {
  AgentPreset, ApprovalGrantView, BoardCard, Conversation, CronRun, CronTask, EffectReceiptView, FeedEvent, FileChange, FileEvent, Group, GroupMessage, GroupWrite, Health, ImageContentInput, MissionStatusView, PendingActionView, ProviderView, SkillRef, Workspace, AgentWrite, CardWrite, ConversationWrite, ProviderWrite, ScheduleWrite, SseEvent, WorkspaceWrite } from "./types";

async function req<T>(method: string, url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const mutation = method !== "GET" && method !== "HEAD";
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: mutation ? { "content-type": "application/json" } : undefined,
    body: mutation && body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });
  if (res.status === 401 || res.status === 403) void recheckAccess();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const failure = (data && typeof data === "object" ? data : {}) as { error?: unknown; issues?: unknown };
    if (res.status === 401 || res.status === 403) {
      const key = `auth.error.${typeof failure.error === "string" ? failure.error : "UNKNOWN"}`;
      throw new Error(Object.hasOwn(authMessages, key) ? t(key as keyof typeof authMessages) : t("auth.error.UNKNOWN"));
    }
    const message = typeof failure.error === "string" ? failure.error : `HTTP ${res.status}`;
    const issues = Array.isArray(failure.issues) ? failure.issues.filter((issue): issue is string => typeof issue === "string") : [];
    throw new Error([message, ...issues].join("\n"));
  }
  return data as T;
}

export const api = {
  terminalStatus: () => req<import("./types").TerminalStatus>("GET", "/api/terminal"),
  terminalCreate: (body: { agent_id?: string; workspace_id?: string; cols: number; rows: number }) => req<{ session: import("./types").TerminalSession; shellIntegration: boolean }>("POST", "/api/terminal/sessions", body),
  terminalClose: (id: string) => req<{ ok: true }>("DELETE", `/api/terminal/sessions/${encodeURIComponent(id)}`),
  terminalAssist: (body: { mode: "command" | "complete" | "explain"; input: string; output?: string; cwd?: string; exit_code?: number; agent_id?: string }, signal?: AbortSignal) =>
    req<{ text: string; fix?: string; model: string }>("POST", "/api/terminal/assist", body, signal),
  setupContext: (workspaceId: string) => req<{ ready: boolean; error?: string; tools: string[]; agents: Array<{id: string; name: string; slug: string; description: string}>; skills: Array<{name: string; description: string; path: string}> }>("GET", `/api/setup-context?workspace_id=${encodeURIComponent(workspaceId)}`),
  appUpdates: () => req<{ current: string; latest: string; status: "current" | "available" | "ahead" | "unknown"; selfUpdate: import("./types").SelfUpdateInfo }>("GET", "/api/app-updates"),
  appUpdateState: (signal?: AbortSignal) => req<import("./types").SelfUpdateInfo & { version: string }>("GET", "/api/app-updates/state", undefined, signal),
  applyAppUpdate: (force: boolean) => req<import("./types").SelfUpdateInfo["state"]>("POST", "/api/app-updates/apply", { force }),
  updateAllPackages: () => req<import("./types").PackageOperation>("POST", "/api/packages/update-all", {}),
  subagentTranscript: (conversationId: string, id: string, signal?: AbortSignal) => req<{ subagent: import("./types").SubagentView; entries: import("./types").HistoryEntry[]; truncated: boolean }>("GET", `/api/conversations/${encodeURIComponent(conversationId)}/subagents/${encodeURIComponent(id)}`, undefined, signal),
  githubConnection: () => req<GitHubConnectionState>("GET", "/api/github/connection"),
  connectGithub: () => req<GitHubConnectionState>("POST", "/api/github/connection"),
  cancelGithub: () => req<{ ok: true }>("DELETE", "/api/github/connection"),
  packageUpdates: () => req<{ updates: import("./types").PackageUpdate[] }>("GET", "/api/packages/updates"),
  packages: () => req<PackageState>("GET", "/api/packages"),
  packageCatalog: (q: string, type: string, page: number) => req<{ packages: PackageCard[]; hasNext: boolean }>("GET", `/api/packages/catalog?${new URLSearchParams({ q, type, page: String(page) })}`),
  changePackage: (name: string, action: "install" | "remove" | "update") => req<PackageOperation>("POST", "/api/packages", { name, action }),
  reloadPackages: () => req<{ deferred: number }>("POST", "/api/packages/reload"),
  machineMetrics: () => req<import("../../src/machine-types").MachineMetrics>("GET", "/api/machine"),
  health: () => req<Health>("GET", "/api/health"),
  mcp: () => req<{ mcpServers: Record<string, unknown> }>("GET", "/api/mcp"),
  saveMcp: (config: unknown) => req<{ ok: true }>("PUT", "/api/mcp", config),

  providers: () => req<{ providers: ProviderView[] }>("GET", "/api/providers"),
  createProvider: (b: ProviderWrite) => req<{ ok: true }>("POST", "/api/providers", b),
  updateProvider: (id: string, b: ProviderWrite) => req<{ ok: true }>("PUT", `/api/providers/${id}`, b),
  deleteProvider: (id: string) => req<{ ok: true }>("DELETE", `/api/providers/${id}`),
  startProviderLogin: (id: string, type: "api_key" | "oauth") =>
    req<{ id: string }>("POST", `/api/providers/${id}/login`, { type }),
  replyProviderLogin: (id: string, value: string) =>
    req<{ ok: true }>("POST", `/api/provider-logins/${id}/reply`, { value }),
  cancelProviderLogin: (id: string) => req<{ ok: true }>("DELETE", `/api/provider-logins/${id}`),

  skills: () => req<{ skills: SkillRef[] }>("GET", "/api/skills"),
  uploadSkills: (files: Array<{ path: string; content: string }>) => req<{ imported: string[]; skipped: string[]; dest: string }>("POST", "/api/skills/upload", { files }),
  importSkills: (source: string, overwrite?: boolean) =>
    req<{ imported: string[]; skipped: string[]; dest: string }>("POST", "/api/skills/import", { source, overwrite }),

  agents: () => req<{ agents: AgentPreset[] }>("GET", "/api/agents"),
  agent: (id: string) => req<{ agent: AgentPreset }>("GET", `/api/agents/${id}`),
  createAgent: (b: AgentWrite) => req<{ agent: AgentPreset }>("POST", "/api/agents", b),
  updateAgent: (id: string, b: AgentWrite) => req<{ agent: AgentPreset }>("PUT", `/api/agents/${id}`, b),
  deleteAgent: (id: string) => req<{ ok: true }>("DELETE", `/api/agents/${id}`),
  validateAgent: (id: string) => req<{ errors: string[]; warnings: string[] }>("POST", `/api/agents/${id}/validate`),
  setDefaultAgent: (id: string) => req<{ ok: true }>("POST", `/api/agents/${id}/default`),

  workspaces: () => req<{ workspaces: Workspace[] }>("GET", "/api/workspaces"),
  createWorkspace: (b: WorkspaceWrite) => req<{ workspace: Workspace }>("POST", "/api/workspaces", b),
  updateWorkspace: (id: string, b: WorkspaceWrite) => req<{ workspace: Workspace }>("PUT", `/api/workspaces/${id}`, b),
  deleteWorkspace: (id: string) => req<{ ok: true }>("DELETE", `/api/workspaces/${id}`),
  browse: (path?: string) =>
    req<{ path: string; parent: string | null; entries: Array<{ name: string; path: string; type: "dir" | "file" }> }>(
      "GET", `/api/fs/browse${path ? `?path=${encodeURIComponent(path)}` : ""}`,
    ),
  workspaceActivity: (id: string) =>
    req<{ files: FileChange[]; totals: { additions: number; deletions: number }; conversations: number }>(
      "GET", `/api/workspaces/${id}/activity`,
    ),


  conversations: (workspaceId?: string, agentId?: string) => {
    const q = new URLSearchParams();
    if (workspaceId) q.set("workspace_id", workspaceId);
    if (agentId) q.set("agent_id", agentId);
    const qs = q.toString();
    return req<{ conversations: Conversation[] }>("GET", `/api/conversations${qs ? `?${qs}` : ""}`);
  },
  conversation: (id: string) =>
    req<{ conversation: Conversation; live: boolean; streaming: boolean; runtime?: string }>("GET", `/api/conversations/${id}`),
  createConversation: (b: ConversationWrite) => req<{ conversation: Conversation }>("POST", "/api/conversations", b),
  deleteConversation: (id: string) => req<{ ok: true }>("DELETE", `/api/conversations/${id}`),

  groups: () => req<{ groups: Group[] }>("GET", "/api/groups"),
  group: (id: string) => req<{ group: Group }>("GET", `/api/groups/${id}`),
  createGroup: (b: GroupWrite) => req<{ group: Group }>("POST", "/api/groups", b),
  deleteGroup: (id: string) => req<{ ok: true }>("DELETE", `/api/groups/${id}`),
  groupMessages: (id: string) => req<{ messages: GroupMessage[] }>("GET", `/api/groups/${id}/messages`),
  sendGroupMessage: (id: string, text: string) =>
    req<{ ok: true }>("POST", `/api/groups/${id}/messages`, { text }),
  sendMessage: (id: string, text: string, images?: ImageContentInput[]) =>
    req<{ ok: true; accepted?: { requestId: string; submissionId?: number; duplicate: boolean; queued?: boolean } }>("POST", `/api/conversations/${id}/messages`, { text, images }),
  stopConversation: (id: string, force = false) =>
    req<{ ok: true; forced?: boolean }>("POST", `/api/conversations/${id}/stop`, force ? { force: true } : undefined),
  // Missions durables : statut, approbations, budget (#16)
  mission: (id: string) => req<{ mission: MissionStatusView }>("GET", `/api/conversations/${id}/mission`),
  approvals: (id: string) =>
    req<{ pendingActions: PendingActionView[]; grants: ApprovalGrantView[]; receipts: EffectReceiptView[] }>("GET", `/api/conversations/${id}/approvals`),
  decideApproval: (id: string, pendingActionId: string, decision: "approved" | "denied", denialReason?: string) =>
    req<{ ok: true }>("POST", `/api/conversations/${id}/approvals`, { pendingActionId, decision, denialReason }),
  revokeGrant: (id: string, grantId: string) => req<{ ok: true }>("POST", `/api/conversations/${id}/approvals/${grantId}/revoke`),
  updateBudget: (id: string, b: { missionCalls?: number; missionTokens?: number; dailyCalls?: number; dailyTokens?: number }) =>
    req<{ ok: true; mission: MissionStatusView }>("POST", `/api/conversations/${id}/budget`, b),
  switchModel: (id: string, provider: string, modelId: string, thinking?: import("./types").ThinkingLevel, scope: "conversation" | "preset" = "conversation") =>
    req<Conversation>("POST", `/api/conversations/${id}/model`, { provider, id: modelId, thinking, scope }),
  dismissConfiguration: (id: string) => req<Conversation>("DELETE", `/api/conversations/${id}/model`),
  history: (id: string) =>
    req<{ messages: Array<{ role: string; text: string }>; entries: import("./types").HistoryEntry[] }>(
      "GET", `/api/conversations/${id}/history`,
    ),
  conversationFiles: (id: string) => req<{ files: FileChange[] }>("GET", `/api/conversations/${id}/files`),
  conversationSubagents: (id: string, signal?: AbortSignal) =>
    req<{ live: boolean; subagents: import("./types").SubagentView[] }>("GET", `/api/conversations/${id}/subagents`, undefined, signal),
  fileDetail: (id: string, path: string) =>
    req<{ path: string; operations: FileEvent[] }>("GET", `/api/conversations/${id}/file?path=${encodeURIComponent(path)}`),
  workspaceFeed: (id: string) =>
    req<{ events: FeedEvent[]; conversations: number }>("GET", `/api/workspaces/${id}/feed`),
  workspaceTree: (id: string) =>
    req<{ root: string; tree: import("./FileViews").TreeNode[] }>("GET", `/api/workspaces/${id}/tree`),
  board: (id: string) => req<{ cards: BoardCard[] }>("GET", `/api/workspaces/${id}/board`),
  boardCreateCard: (id: string, b: CardWrite) => req<{ card: BoardCard }>("POST", `/api/workspaces/${id}/board/cards`, b),
  boardUpdateCard: (id: string, cardId: string, b: CardWrite) => req<{ card: BoardCard }>("PUT", `/api/workspaces/${id}/board/cards/${cardId}`, b),
  boardMove: (id: string, cardId: string, status: string) => req<{ card: BoardCard }>("POST", `/api/workspaces/${id}/board/cards/${cardId}/move`, { status }),
  boardComment: (id: string, cardId: string, b: { text: string; author?: string }) => req<{ card: BoardCard }>("POST", `/api/workspaces/${id}/board/cards/${cardId}/comments`, b),
  boardDeleteCard: (id: string, cardId: string) => req<{ ok: true }>("DELETE", `/api/workspaces/${id}/board/cards/${cardId}`),
  boardStartWork: (id: string, cardId: string) =>
    req<{ conversation: Conversation; card: BoardCard }>("POST", `/api/workspaces/${id}/board/cards/${cardId}/start`),
  boardCardActivity: (id: string, cardId: string) =>
    req<{ totals: { additions: number; deletions: number; files: number }; perConversation: Array<{ conversationId: string; additions: number; deletions: number }> }>(
      "GET", `/api/workspaces/${id}/board/cards/${cardId}/activity`,
    ),
  workspaceFile: (id: string, path: string) =>
    req<{ file: { path: string; name: string; size: number; content: string; truncated: boolean } }>(
      "GET", `/api/workspaces/${id}/file?path=${encodeURIComponent(path)}`,
    ),

  schedules: () => req<{ schedules: CronTask[] }>("GET", "/api/schedules"),
  createSchedule: (b: ScheduleWrite) => req<{ schedule: CronTask }>("POST", "/api/schedules", b),
  updateSchedule: (id: string, b: ScheduleWrite) => req<{ schedule: CronTask }>("PUT", `/api/schedules/${id}`, b),
  deleteSchedule: (id: string) => req<{ ok: true }>("DELETE", `/api/schedules/${id}`),
  fireSchedule: (id: string) => req<{ ok: true }>("POST", `/api/schedules/${id}/run`),
  runs: (id: string) => req<{ runs: CronRun[] }>("GET", `/api/schedules/${id}/runs`),
};

/** All feeds share bounded reconnects and the gate's fresh access check. */
export type EventConnectionState = "connecting" | "connected" | "reconnecting" | "closed";
const eventClosers = new Set<() => void>();
export function closeAllEvents(): void { for (const close of eventClosers) close(); }

export function openEvents(
  url: string,
  onEvent: (event: SseEvent) => void,
  opts?: { onOpen?: () => void; onClose?: () => void; onStateChange?: (state: EventConnectionState) => void; stopOnEvents?: string[] },
): () => void {
  let source: EventSource | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  let hiddenAt: number | null = null;
  const disconnect = () => {
    if (!source) return;
    source.onmessage = null;
    source.onopen = null;
    source.onerror = null;
    source.close();
    source = undefined;
  };
  const connect = () => {
    if (closed) return;
    clearTimeout(timer);
    timer = undefined;
    disconnect();
    source = new EventSource(url);
    source.onmessage = (msg) => {
      try {
        const event = JSON.parse(msg.data) as SseEvent;
        if (opts?.stopOnEvents?.includes(event.type)) close();
        onEvent(event);
      }
      catch { /* Ignore non-JSON events. */ }
    };
    source.onopen = () => { opts?.onStateChange?.("connected"); opts?.onOpen?.(); };
    source.onerror = () => {
      disconnect();
      opts?.onStateChange?.("reconnecting");
      // Stop native retries while verifying; never reconnect a revoked session.
      timer = setTimeout(() => {
        timer = undefined;
        void recheckAccess().then((allowed) => { if (allowed && !closed) connect(); });
      }, 5000);
    };
  };
  const resumeNow = (force = false) => {
    if (closed) return;
    const stale = !source || source.readyState !== EventSource.OPEN || Boolean(timer) || force;
    if (!stale) return;
    clearTimeout(timer);
    timer = undefined;
    disconnect();
    opts?.onStateChange?.("reconnecting");
    void recheckAccess().then((allowed) => { if (allowed && !closed) connect(); });
  };
  const onVisibility = () => {
    if (typeof document === "undefined") return;
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
    const awayMs = hiddenAt === null ? 0 : Date.now() - hiddenAt;
    hiddenAt = null;
    // Mobile PWAs often freeze sockets silently in the background; cycle after >15s away.
    resumeNow(awayMs > 15_000);
  };
  const onOnline = () => resumeNow(true);
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
  if (typeof window !== "undefined") window.addEventListener("online", onOnline);
  const close = () => {
    closed = true;
    clearTimeout(timer);
    disconnect();
    if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
    if (typeof window !== "undefined") window.removeEventListener("online", onOnline);
    eventClosers.delete(close);
    opts?.onStateChange?.("closed");
    opts?.onClose?.();
  };
  eventClosers.add(close);
  opts?.onStateChange?.("connecting");
  connect();
  return close;
}

export interface BrowserProfile { id: string; name: string; agentIds: string[]; humanControl: boolean; running: boolean }
export interface BrowserTab { id: string; title: string; url: string }
export const browserApi = {
  profiles: () => req<{profiles: BrowserProfile[]; installed: boolean}>('GET','/api/browser/profiles'),
  create: (name: string, agentIds: string[]) => req<BrowserProfile>('POST','/api/browser/profiles',{name,agentIds}),
  update: (id: string, name: string, agentIds: string[]) => req<BrowserProfile>('PUT',`/api/browser/profiles/${id}`,{name,agentIds}),
  tabs: (id: string) => req<{tabs: BrowserTab[]}>('GET',`/api/browser/profiles/${id}/tabs`),
  control: (id: string, human: boolean) => req<{humanControl: boolean}>('POST',`/api/browser/profiles/${id}/control`,{human}),
  action: (id: string, command: Record<string,unknown>) => req<{tabs: BrowserTab[]}>('POST',`/api/browser/profiles/${id}/action`,command),
  stop: (id: string) => req('POST',`/api/browser/profiles/${id}/stop`,{}),
};

/** Coffre d'identifiants des navigateurs (propriétaire uniquement). Les mots de passe ne sont lus qu'à la demande. */
export interface VaultEntry {
  id: string; name: string; url: string; host: string; username: string; hasNote: boolean;
  allAgents: boolean; agentIds: string[]; source: "manual" | "chat" | "import";
  created_at: string; updated_at: string; last_used_at: string | null;
}
export interface VaultWrite { name?: string; url?: string; username?: string; password?: string; note?: string; allAgents?: boolean; agentIds?: string[]; source?: "manual" | "chat" }
export const vaultApi = {
  list: () => req<{ entries: VaultEntry[] }>("GET", "/api/vault"),
  create: (body: VaultWrite & { url: string; password: string }) => req<{ entry: VaultEntry }>("POST", "/api/vault", body),
  update: (id: string, body: VaultWrite) => req<{ entry: VaultEntry }>("PUT", `/api/vault/${id}`, body),
  remove: (id: string) => req<Record<string, never>>("DELETE", `/api/vault/${id}`),
  reveal: (id: string) => req<{ password: string; note: string }>("POST", `/api/vault/${id}/reveal`, {}),
  importGoogle: (body: { csv: string; overwrite: boolean; allAgents: boolean; agentIds: string[] }) =>
    req<{ added: number; updated: number; skipped: number; invalid: number }>("POST", "/api/vault/import", body),
};

/** Artifacts publiés par les agents (lecture et gestion par le propriétaire). */
export interface ArtifactVersion { n: number; file: string; size: number; created_at: string; note?: string }
export interface ArtifactItem {
  id: string; title: string; ext: string; kind: "html" | "markdown" | "image" | "table" | "code" | "pdf" | "canvas"; mime: string;
  conversation_id: string | null; agent_id: string | null; created_at: string; updated_at: string; versions: ArtifactVersion[];
}
export const artifactsApi = {
  list: (conversationId?: string) => req<{ artifacts: ArtifactItem[] }>("GET", `/api/artifacts${conversationId ? `?conversation=${encodeURIComponent(conversationId)}` : ""}`),
  get: (id: string) => req<{ artifact: ArtifactItem }>("GET", `/api/artifacts/${id}`),
  rename: (id: string, title: string) => req<{ artifact: ArtifactItem }>("PATCH", `/api/artifacts/${id}`, { title }),
  remove: (id: string) => req<Record<string, never>>("DELETE", `/api/artifacts/${id}`),
  rawUrl: (id: string, version?: number, download = false) => `/api/artifacts/${id}/raw?${new URLSearchParams({ ...(version ? { v: String(version) } : {}), ...(download ? { download: "1" } : {}) })}`,
};
