import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { test } from "node:test";
import { PiPool } from "../src/pool.js";

function hang(): ChildProcess {
  return spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
}

class WedgedRpcClient {
  process: ChildProcess;
  stopped = false;
  abortCalls = 0;
  private listeners = new Set<(e: unknown) => void>();

  constructor(private readonly hangAbort = true) {
    this.process = hang();
  }

  async start() {}
  async stop() {
    this.stopped = true;
    try { this.process.kill("SIGKILL"); } catch { /* déjà mort */ }
  }
  onEvent(l: (e: unknown) => void) { this.listeners.add(l); return () => this.listeners.delete(l); }
  async getState() {
    // Simule un enfant `pi` figé qui ne répond plus au RPC.
    return await new Promise<never>(() => {});
  }
  async getAvailableModels() { return []; }
  async getAvailableThinkingLevels() { return []; }
  async setThinkingLevel() {}
  async prompt() { return { disposition: "started" }; }
  async abort() {
    this.abortCalls++;
    if (this.hangAbort) return await new Promise<never>(() => {});
  }
  async setModel() { return {}; }
}

test("pool.abort escalade automatiquement en kill + reset si l'enfant pi est figé", async () => {
  const clients: WedgedRpcClient[] = [];
  const events: string[] = [];
  const statuses: string[] = [];
  const pool = new PiPool({
    factory: () => {
      const c = new WedgedRpcClient(true);
      clients.push(c);
      return c;
    },
    callbacks: {
      onEvent: (_id, e) => events.push(String((e as { type?: string })?.type ?? "")),
      onStatus: (_id, s) => statuses.push(s),
    },
  });
  try {
    // Simule un enfant démarré qui devient figé pendant un tour
    let booted = false;
    const realPool = new PiPool({
      factory: () => {
        const c = new WedgedRpcClient(true);
        const origGetState = c.getState.bind(c);
        c.getState = async () => {
          if (!booted) { booted = true; return { sessionFile: "/tmp/s.jsonl", isStreaming: true }; }
          return origGetState();
        };
        clients.push(c);
        return c;
      },
      callbacks: {
        onEvent: (_id, e) => events.push(String((e as { type?: string })?.type ?? "")),
        onStatus: (_id, s) => statuses.push(s),
      },
    });
    await realPool.ensure("conv-stuck", { cwd: "/tmp", args: [] });
    const res = await realPool.abort("conv-stuck", { timeoutMs: 80 });
    assert.equal(res.forced, true);
    assert.equal(realPool.isLive("conv-stuck"), false);
    assert.equal(realPool.size, 0);
    assert.equal(clients[0]!.stopped, true);
    assert.ok(events.includes("agent_end"), "agent_end doit être émis pour débloquer l'UI");
    assert.ok(events.includes("agent_settled"), "agent_settled doit être émis pour débloquer les files");
    assert.equal(statuses.at(-1), "idle");
    await realPool.dispose();
  } finally {
    await pool.dispose();
  }
});

test("pool.abort({ force: true }) tue immédiatement sans attendre l'abort RPC", async () => {
  let booted = false;
  const clients: WedgedRpcClient[] = [];
  const pool = new PiPool({
    factory: () => {
      const c = new WedgedRpcClient(true);
      const origGetState = c.getState.bind(c);
      c.getState = async () => {
        if (!booted) { booted = true; return { sessionFile: "/tmp/s2.jsonl", isStreaming: true }; }
        return origGetState();
      };
      clients.push(c);
      return c;
    },
  });
  try {
    await pool.ensure("conv-force", { cwd: "/tmp", args: [] });
    const t0 = Date.now();
    const res = await pool.abort("conv-force", { force: true, timeoutMs: 5_000 });
    assert.equal(res.forced, true);
    assert.equal(clients[0]!.abortCalls, 0, "force ne doit pas attendre l'abort RPC");
    assert.equal(pool.isLive("conv-force"), false);
    assert.ok(Date.now() - t0 < 1_500, "force stop doit être quasi immédiat");
  } finally {
    await pool.dispose();
  }
});
