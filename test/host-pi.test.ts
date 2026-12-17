import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  codingAgentRoot,
  findPackageFrom,
  hostPiPackage,
  piAiProviders,
  piAiRoot,
  piCliPath,
  resolveHostPiPackage,
  resolveManagedInstall,
} from "../src/host-pi.js";

const version = (root: string) => JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version as string;
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const hostPiModuleUrl = pathToFileURL(join(repoRoot, "src/host-pi.ts")).href;
const tsxBin = join(repoRoot, "node_modules", ".bin", process.platform === "win32" ? "tsx.cmd" : "tsx");

const noHostPi = hostPiPackage === null
  ? "aucune installation pi résolvable (pas de binaire pi hors node_modules/.bin du projet)"
  : false;

function writeFakeReleasePackages(nodeModulesDir: string, ver: string): { codingAgent: string; piAi: string } {
  const codingAgent = join(nodeModulesDir, "@earendil-works", "pi-coding-agent");
  const piAi = join(nodeModulesDir, "@earendil-works", "pi-ai");
  mkdirSync(join(codingAgent, "dist"), { recursive: true });
  mkdirSync(join(piAi, "dist", "providers"), { recursive: true });
  writeFileSync(join(codingAgent, "package.json"), JSON.stringify({ name: "@earendil-works/pi-coding-agent", version: ver, type: "module" }));
  writeFileSync(join(codingAgent, "dist", "index.js"), `export const version = ${JSON.stringify(ver)};\n`);
  writeFileSync(join(codingAgent, "dist", "cli.js"), "#!/usr/bin/env node\n");
  chmodSync(join(codingAgent, "dist", "cli.js"), 0o755);
  writeFileSync(join(piAi, "package.json"), JSON.stringify({ name: "@earendil-works/pi-ai", version: ver, type: "module" }));
  writeFileSync(join(piAi, "dist", "index.js"), `export const version = ${JSON.stringify(ver)};\n`);
  writeFileSync(join(piAi, "dist", "providers", "all.js"), "export const getBuiltinProviders = () => [];\n");
  return { codingAgent, piAi };
}

function createManagedInstall(root: string, ver: string, opts: { withManifest?: boolean } = {}) {
  const binDir = join(root, "bin");
  const installDir = join(root, "install");
  const releaseModules = join(installDir, "releases", ver, "node_modules");
  mkdirSync(binDir, { recursive: true });
  mkdirSync(installDir, { recursive: true });

  const launcher = join(binDir, "pi");
  writeFileSync(launcher, "#!/bin/sh\nexec \"$0\"\n");
  chmodSync(launcher, 0o755);

  if (opts.withManifest !== false) {
    writeFileSync(join(installDir, "managed-install.json"), JSON.stringify({ layout: "releases-v1" }));
  }
  writeFileSync(join(installDir, "current-version"), `${ver}\n`);
  const pkgs = writeFakeReleasePackages(releaseModules, ver);
  const realInstall = realpathSync(installDir);
  return {
    binDir,
    launcher,
    installDir,
    expectedCodingAgent: join(realInstall, "releases", ver, "node_modules", "@earendil-works", "pi-coding-agent"),
    expectedPiAi: join(realInstall, "releases", ver, "node_modules", "@earendil-works", "pi-ai"),
    pkgs,
  };
}

function createClassicInstall(root: string, ver: string) {
  const binDir = join(root, "bin");
  const libModules = join(root, "lib", "node_modules");
  mkdirSync(binDir, { recursive: true });
  const pkgs = writeFakeReleasePackages(libModules, ver);
  const bin = join(binDir, "pi");
  symlinkSync(join(pkgs.codingAgent, "dist", "cli.js"), bin);
  return {
    binDir,
    bin,
    expectedCodingAgent: realpathSync(pkgs.codingAgent),
  };
}

test("le CLI spawné et le catalogue providers viennent de la même installation pi", { skip: noHostPi }, () => {
  assert.ok(existsSync(piCliPath), `entry CLI absente: ${piCliPath}`);
  assert.equal(codingAgentRoot, hostPiPackage);
  assert.equal(piCliPath, join(codingAgentRoot, "dist/cli.js"));
  const fromBinary = findPackageFrom("@earendil-works/pi-ai", codingAgentRoot);
  assert.ok(fromBinary, "pi-ai introuvable en marchant depuis le binaire pi résolu");
  assert.equal(piAiRoot, fromBinary);
  assert.equal(version(piAiRoot), version(codingAgentRoot));
});

test("le catalogue hôte connaît les providers utilisés par les presets", () => {
  const providers = piAiProviders.getBuiltinProviders();
  assert.ok(providers.includes("kimi-coding"));
  assert.ok(piAiProviders.getBuiltinModels("kimi-coding").length > 0);
  assert.ok(piAiProviders.builtinProviders().some((provider) => provider.id === "deepseek"));
});

test("installation gérée : PI_MANAGED_INSTALL_ROOT résout le package de la release active et prime sur PATH", () => {
  const tmp = mkdtempSync(join(tmpdir(), "cogitator-host-pi-"));
  try {
    const managed = createManagedInstall(join(tmp, "managed"), "1.10.0");
    const classic = createClassicInstall(join(tmp, "classic"), "1.5.0");

    const resolved = resolveHostPiPackage({
      env: { PI_MANAGED_INSTALL_ROOT: managed.installDir },
      findBins: () => [classic.bin],
    });
    assert.equal(resolved, managed.expectedCodingAgent);
    assert.equal(findPackageFrom("@earendil-works/pi-ai", resolved!), managed.expectedPiAi);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("installation gérée hors de pi : le script lanceur résout via ../install/managed-install.json", () => {
  const tmp = mkdtempSync(join(tmpdir(), "cogitator-host-pi-"));
  try {
    const managed = createManagedInstall(join(tmp, "agent"), "1.10.0");
    const envPath = [managed.binDir, process.env.PATH ?? "/usr/bin:/bin"].filter(Boolean).join(":");

    const resolvedFromPath = resolveHostPiPackage({ env: { PATH: envPath } });
    assert.equal(resolvedFromPath, managed.expectedCodingAgent);
    assert.equal(findPackageFrom("@earendil-works/pi-ai", resolvedFromPath!), managed.expectedPiAi);

    // Un lien symbolique vers le script lanceur suit jusqu'à bin/pi puis résout ../install/.
    const symlinkBinDir = join(tmp, "local-bin");
    mkdirSync(symlinkBinDir, { recursive: true });
    const linked = join(symlinkBinDir, "pi");
    symlinkSync(managed.launcher, linked);

    const resolvedFromSymlink = resolveHostPiPackage({
      env: {},
      findBins: () => [linked],
    });
    assert.equal(resolvedFromSymlink, managed.expectedCodingAgent);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("installation classique par lien symbolique et filtrage de node_modules/.bin restent préservés", () => {
  const tmp = mkdtempSync(join(tmpdir(), "cogitator-host-pi-"));
  try {
    const projectBin = join(tmp, "proj", "node_modules", ".bin", "pi");
    mkdirSync(dirname(projectBin), { recursive: true });
    writeFileSync(projectBin, "#!/bin/sh\n");
    chmodSync(projectBin, 0o755);

    const classic = createClassicInstall(join(tmp, "classic"), "1.9.0");
    assert.equal(
      resolveHostPiPackage({ env: {}, findBins: () => [projectBin, classic.bin] }),
      classic.expectedCodingAgent,
    );

    const managed = createManagedInstall(join(tmp, "managed"), "1.10.0");
    assert.equal(
      resolveHostPiPackage({ env: {}, findBins: () => [projectBin, managed.launcher] }),
      managed.expectedCodingAgent,
    );
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("installation gérée invalide ou sans managed-install.json est ignorée sans lever d'erreur", () => {
  const tmp = mkdtempSync(join(tmpdir(), "cogitator-host-pi-"));
  try {
    const classic = createClassicInstall(join(tmp, "classic"), "1.9.0");

    // current-version vide ou traversée de chemin → null, repli sur PATH.
    const badDir = join(tmp, "bad-install");
    mkdirSync(badDir, { recursive: true });
    writeFileSync(join(badDir, "current-version"), "../escape\n");
    assert.equal(resolveManagedInstall(badDir), null);
    assert.equal(
      resolveHostPiPackage({
        env: { PI_MANAGED_INSTALL_ROOT: badDir },
        findBins: () => [classic.bin],
      }),
      classic.expectedCodingAgent,
    );

    writeFileSync(join(badDir, "current-version"), "   \n");
    assert.equal(resolveManagedInstall(badDir), null);

    // Script sans ../install/managed-install.json → non reconnu comme installation gérée.
    const noManifest = createManagedInstall(join(tmp, "no-manifest"), "1.10.0", { withManifest: false });
    assert.equal(resolveHostPiPackage({ env: {}, findBins: () => [noManifest.launcher] }), null);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("chargement réel du module host-pi dans les deux modes d'installation gérée", () => {
  const tmp = mkdtempSync(join(tmpdir(), "cogitator-host-pi-e2e-"));
  try {
    const managed = createManagedInstall(join(tmp, "agent"), "1.10.0");
    const script = `
      (async () => {
        const mod = await import(${JSON.stringify(hostPiModuleUrl)});
        console.log(JSON.stringify({
          hostPiPackage: mod.hostPiPackage,
          codingAgentRoot: mod.codingAgentRoot,
          piAiRoot: mod.piAiRoot,
          piCliPath: mod.piCliPath,
        }));
      })();
    `;

    // 1. À l'exécution dans pi : PI_MANAGED_INSTALL_ROOT défini.
    const inPiOut = execFileSync(tsxBin, ["-e", script], {
      cwd: repoRoot,
      encoding: "utf8",
      env: { ...process.env, PI_MANAGED_INSTALL_ROOT: managed.installDir },
    }).trim();
    const inPi = JSON.parse(inPiOut) as Record<string, string | null>;
    assert.equal(inPi.hostPiPackage, managed.expectedCodingAgent);
    assert.equal(inPi.codingAgentRoot, managed.expectedCodingAgent);
    assert.equal(inPi.piAiRoot, managed.expectedPiAi);
    assert.equal(inPi.piCliPath, join(managed.expectedCodingAgent, "dist/cli.js"));

    // 2. Hors de pi : pas de PI_MANAGED_INSTALL_ROOT, script ~/.pi/agent/bin/pi en tête du PATH.
    const outEnv = { ...process.env };
    delete outEnv.PI_MANAGED_INSTALL_ROOT;
    outEnv.PATH = [managed.binDir, process.env.PATH ?? "/usr/bin:/bin"].filter(Boolean).join(":");
    const outPiOut = execFileSync(tsxBin, ["-e", script], {
      cwd: repoRoot,
      encoding: "utf8",
      env: outEnv,
    }).trim();
    const outPi = JSON.parse(outPiOut) as Record<string, string | null>;
    assert.equal(outPi.hostPiPackage, managed.expectedCodingAgent);
    assert.equal(outPi.codingAgentRoot, managed.expectedCodingAgent);
    assert.equal(outPi.piAiRoot, managed.expectedPiAi);
    assert.equal(outPi.piCliPath, join(managed.expectedCodingAgent, "dist/cli.js"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
