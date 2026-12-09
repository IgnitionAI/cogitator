/**
 * Garde-fous processus pour éviter qu'une promesse rejetée isolée ou une erreur
 * socket transitoire (EPIPE / ECONNRESET) ne fasse tomber tout le contrôleur Cogitator.
 */

const TRANSIENT_STREAM_CODES = new Set([
  "EPIPE",
  "ECONNRESET",
  "ECONNABORTED",
  "ERR_STREAM_WRITE_AFTER_END",
  "ERR_STREAM_DESTROYED",
  "ERR_HTTP_HEADERS_SENT",
]);

/** Journalise un rejet non géré. Ne relance pas : le processus reste vivant. */
export function onUnhandledRejection(reason: unknown): void {
  const detail = reason instanceof Error ? (reason.stack ?? reason.message) : String(reason);
  console.error("[cogitator] unhandledRejection", detail);
}

/**
 * Journalise une exception non interceptée.
 * Les erreurs réseau/stream transitoires (client SSE/WS déconnecté brutalement)
 * sont journalisées sans tuer le serveur ; toute autre erreur fatale laisse
 * Node terminer proprement pour permettre un redémarrage systemd sain.
 */
export function onUncaughtException(error: unknown): void {
  const code = (error as { code?: unknown } | null)?.code;
  const detail = error instanceof Error ? (error.stack ?? error.message) : String(error);
  console.error("[cogitator] uncaughtException", detail);
  if (typeof code === "string" && TRANSIENT_STREAM_CODES.has(code)) return;
  process.exitCode = 1;
}
