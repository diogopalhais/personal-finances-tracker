import { seed } from "./seed";
import { processRecurringTransactions } from "./recurring";

let initialized = false;

export async function initDb() {
  if (initialized) return;
  initialized = true;
  await seed();
  await processRecurringTransactions();
}

/**
 * Run recurring check. Called periodically from data-loading paths
 * to ensure new recurring entries are generated even on long-running servers.
 */
let lastRecurringCheck = 0;
const RECURRING_CHECK_INTERVAL = 1000 * 60 * 60; // 1 hour

export async function ensureRecurring() {
  const now = Date.now();
  if (now - lastRecurringCheck < RECURRING_CHECK_INTERVAL) return;
  lastRecurringCheck = now;
  await processRecurringTransactions();
}
