import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// Tests du hook scripts/git-hooks/pre-push (issue #94).
// Le hook est exécuté tel quel (jamais modifié) dans un dépôt git temporaire
// afin de disposer de SHAs réels pour `git merge-base --is-ancestor`.

const HOOK = resolve(dirname(fileURLToPath(import.meta.url)), "../scripts/git-hooks/pre-push");
const ZERO = "0".repeat(40);

const repo = mkdtempSync(join(tmpdir(), "cogitator-git-hooks-"));
test.after(() => rmSync(repo, { recursive: true, force: true }));

const gitEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: "Cogitator Test",
  GIT_AUTHOR_EMAIL: "cogitator-test@example.invalid",
  GIT_COMMITTER_NAME: "Cogitator Test",
  GIT_COMMITTER_EMAIL: "cogitator-test@example.invalid",
};

function git(...args: string[]): string {
  return execFileSync("git", args, { cwd: repo, env: gitEnv, encoding: "utf8" }).trim();
}

// c1 (base) ← c2 (descendant) : permet les cas fast-forward et force-push.
git("init", "-q", "-b", "dev");
git("commit", "-q", "--allow-empty", "-m", "c1");
const c1 = git("rev-parse", "HEAD");
git("commit", "-q", "--allow-empty", "-m", "c2");
const c2 = git("rev-parse", "HEAD");
assert.notEqual(c1, c2);

function runHook(stdin: string): { status: number; stderr: string } {
  const r = spawnSync("sh", [HOOK], {
    cwd: repo,
    input: stdin,
    encoding: "utf8",
    timeout: 10_000,
  });
  assert.equal(r.error, undefined);
  return { status: r.status ?? -1, stderr: r.stderr };
}

const line = (localRef: string, localSha: string, remoteRef: string, remoteSha: string): string =>
  `${localRef} ${localSha} ${remoteRef} ${remoteSha}\n`;

test("pre-push : force-push (non fast-forward) sur dev refusé", () => {
  // remote = c2 (plus récent), local = c1 : c2 n'est pas ancêtre de c1.
  const r = runHook(line("refs/heads/dev", c1, "refs/heads/dev", c2));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /non fast-forward/);
});

test("pre-push : suppression de dev refusée", () => {
  const r = runHook(line("(delete)", ZERO, "refs/heads/dev", c2));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /suppression/);
});

test("pre-push : fast-forward sur dev accepté", () => {
  // remote = c1, local = c2 : c1 est ancêtre de c2.
  const r = runHook(line("refs/heads/dev", c2, "refs/heads/dev", c1));
  assert.equal(r.status, 0);
  assert.equal(r.stderr, "");
});

test("pre-push : branche non protégée ignorée même en force-push", () => {
  const r = runHook(line("refs/heads/feature-x", c1, "refs/heads/feature-x", c2));
  assert.equal(r.status, 0);
  assert.equal(r.stderr, "");
});

test("pre-push : création d'une branche protégée distante acceptée", () => {
  // remote_sha à zéros = nouvelle branche : rien à protéger.
  const r = runHook(line("refs/heads/main", c2, "refs/heads/main", ZERO));
  assert.equal(r.status, 0);
});

test("pre-push : une violation parmi plusieurs lignes fait échouer le push", () => {
  const stdin =
    line("refs/heads/feature-x", c1, "refs/heads/feature-x", c2) + // ignorée
    line("refs/heads/dev", c2, "refs/heads/dev", c1) + // fast-forward, ok
    line("refs/heads/master", c1, "refs/heads/master", c2); // force-push refusé
  const r = runHook(stdin);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /master/);
});
