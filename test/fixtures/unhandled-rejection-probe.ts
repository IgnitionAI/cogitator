/**
 * Processus enfant : installe les gestionnaires du CLI, injecte un rejet non géré
 * et une erreur stream transitoire (EPIPE), puis vérifie que le process reste vivant.
 */
import { onUncaughtException, onUnhandledRejection } from "../../src/unhandled-rejection.js";

process.on("unhandledRejection", onUnhandledRejection);
process.on("uncaughtException", onUncaughtException);

Promise.reject(new Error("injected-unhandled-rejection"));
setTimeout(() => {
  const err = Object.assign(new Error("broken pipe"), { code: "EPIPE" });
  onUncaughtException(err);
}, 50);
setTimeout(() => {
  process.stdout.write("still-alive\n");
  process.exit(0);
}, 200);
