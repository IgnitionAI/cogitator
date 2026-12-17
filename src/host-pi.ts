import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type * as CodingAgent from "@earendil-works/pi-coding-agent";
import type * as PiAi from "@earendil-works/pi-ai";
import type * as PiAiProviders from "@earendil-works/pi-ai/providers/all";

/**
 * Les packages pi viennent de l'installation hôte (le `pi` du PATH), jamais d'une copie
 * figée : une copie décalée fait diverger le catalogue providers, les logins et les
 * payloads de raisonnement de ce que le binaire exécute réellement.
 * Repli sur les copies locales uniquement en dev/tests (pas de `pi` sur le PATH).
 */
const CODING_AGENT_PKG = "@earendil-works/pi-coding-agent";
const PI_AI_PKG = "@earendil-works/pi-ai";

function manifestName(dir: string): string | undefined {
  const file = join(dir, "package.json");
  if (!existsSync(file)) return undefined;
  try {
    return (JSON.parse(readFileSync(file, "utf8")) as { name?: string }).name;
  } catch {
    return undefined;
  }
}

function findPackageUp(name: string, from: string): string | null {
  for (let dir = from; ; dir = dirname(dir)) {
    if (manifestName(dir) === name) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/** Dossier du package `name` selon la résolution node depuis `from`. */
export function findPackageFrom(name: string, from: string): string | null {
  for (let dir = from; ; dir = dirname(dir)) {
    const candidate = join(dir, "node_modules", name);
    if (existsSync(join(candidate, "package.json"))) return candidate;
    if (dirname(dir) === dir) return null;
  }
}

/**
 * Résout `@earendil-works/pi-coding-agent` dans une installation gérée de pi (`releases-v1`) :
 * `<installRoot>/current-version` → `<installRoot>/releases/<version>/node_modules/@earendil-works/pi-coding-agent`.
 */
export function resolveManagedInstall(installRoot: string): string | null {
  try {
    const version = readFileSync(join(installRoot, "current-version"), "utf8").trim();
    if (!version || version === "." || version === ".." || /[\\/]/.test(version)) return null;
    const candidate = join(realpathSync(installRoot), "releases", version, "node_modules", CODING_AGENT_PKG);
    return manifestName(candidate) === CODING_AGENT_PKG ? candidate : null;
  } catch {
    return null;
  }
}

function packageFromBinary(bin: string): string | null {
  let binDir: string;
  try {
    binDir = dirname(realpathSync(bin));
  } catch {
    return null;
  }
  const direct = findPackageUp(CODING_AGENT_PKG, binDir);
  if (direct) return direct;

  // Installation gérée de pi : `~/.pi/agent/bin/pi` est un script lanceur à côté de `../install/`.
  const managedRoot = join(binDir, "..", "install");
  if (existsSync(join(managedRoot, "managed-install.json"))) {
    return resolveManagedInstall(managedRoot);
  }
  return null;
}

function findPiBins(env: NodeJS.ProcessEnv): string[] {
  try {
    const cmd = process.platform === "win32" ? "where" : "which";
    const args = process.platform === "win32" ? ["pi"] : ["-a", "pi"];
    return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env })
      .trim()
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export interface HostPiResolveOptions {
  env?: NodeJS.ProcessEnv;
  findBins?: (env: NodeJS.ProcessEnv) => string[];
}

/**
 * Résout la racine `@earendil-works/pi-coding-agent` de l'installation hôte :
 * 1. variable `PI_MANAGED_INSTALL_ROOT` exportée par le lanceur de l'installation gérée ;
 * 2. binaires `pi` du PATH (hors `node_modules/.bin`), via remontée de package ou `../install/managed-install.json`.
 */
export function resolveHostPiPackage(options: HostPiResolveOptions = {}): string | null {
  const env = options.env ?? process.env;
  const managedEnv = env.PI_MANAGED_INSTALL_ROOT?.trim();
  if (managedEnv) {
    const fromManaged = resolveManagedInstall(managedEnv);
    if (fromManaged) return fromManaged;
  }

  const bins = (options.findBins ?? findPiBins)(env);
  for (const bin of bins) {
    // Un pi sous node_modules/.bin est le devDependency d'un projet, pas l'installation de l'utilisateur.
    if (!bin || /node_modules[\\/]\.bin[\\/]/.test(bin)) continue;
    const found = packageFromBinary(bin);
    if (found) return found;
  }
  return null;
}

/** Racine `@earendil-works/pi-coding-agent` du `pi` hôte, ou null si aucun binaire résolvable. */
export const hostPiPackage = resolveHostPiPackage();

const bases = [hostPiPackage, findPackageUp("@ignitionai/cogitator", dirname(fileURLToPath(import.meta.url)))].filter((base): base is string => base !== null);

function root(pkg: string): string {
  for (const base of bases) {
    const found = findPackageFrom(pkg, base);
    if (found) return found;
  }
  throw new Error(`package pi introuvable: ${pkg}`);
}

export const codingAgentRoot = hostPiPackage ?? root(CODING_AGENT_PKG);
// Ces packages n'exposent qu'une condition "import" : chargement ESM dynamique.
const load = <T>(...segments: string[]): Promise<T> => import(pathToFileURL(join(...segments)).href) as Promise<T>;

/** Catalogue `pi-ai` résolu depuis le même arbre que le binaire (pas un voisin hoisté supposé). */
export const piAiRoot = findPackageFrom(PI_AI_PKG, codingAgentRoot) ?? root(PI_AI_PKG);

export const piCodingAgent = await load<typeof CodingAgent>(codingAgentRoot, "dist/index.js");
export const piAi = await load<typeof PiAi>(piAiRoot, "dist/index.js");
export const piAiProviders = await load<typeof PiAiProviders>(piAiRoot, "dist/providers/all.js");

/** Entrée CLI exécutée en mode rpc (celle de l'hôte quand elle existe). */
export const piCliPath = join(codingAgentRoot, "dist/cli.js");
