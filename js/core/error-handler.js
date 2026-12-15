/**
 * ATLAS QUIZ — Centralized Error Handler
 * Ensures zero unhandled JS exceptions crash the UI; provides diagnostic logging and graceful recovery.
 */

const MAX_ERROR_LOG = 40;
const errorLog = [];
let toastNotifier = null;

export function registerErrorNotifier(fn) {
  toastNotifier = fn;
}

export function logAppError(context, err, notifyUser = false) {
  const entry = {
    timestamp: new Date().toISOString(),
    context: String(context || 'app'),
    message: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : null
  };
  errorLog.push(entry);
  if (errorLog.length > MAX_ERROR_LOG) {
    errorLog.shift();
  }
  console.error(`[ATLAS QUIZ Error][${entry.context}]`, err);
  if (notifyUser && typeof toastNotifier === 'function') {
    try {
      toastNotifier(entry.message, 'error');
    } catch (_) {
      // Never throw inside error handler
    }
  }
  return entry;
}

export function getErrorLog() {
  return [...errorLog];
}

export function safeCall(context, fn, fallback = null) {
  try {
    return fn();
  } catch (err) {
    logAppError(context, err, false);
    return fallback;
  }
}

export async function safeAsync(context, fn, fallback = null, notifyUser = false) {
  try {
    return await fn();
  } catch (err) {
    logAppError(context, err, notifyUser);
    return fallback;
  }
}

export function initGlobalErrorHandlers() {
  if (typeof window === 'undefined') return;

  window.addEventListener('error', (event) => {
    logAppError('window.onerror', event.error || event.message || 'Unknown runtime error', false);
    event.preventDefault();
  });

  window.addEventListener('unhandledrejection', (event) => {
    logAppError('unhandledrejection', event.reason || 'Unhandled Promise rejection', false);
    event.preventDefault();
  });
}
