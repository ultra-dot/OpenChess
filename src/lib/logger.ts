/**
 * Production-safe logger for OpenChess.
 * All logs are strictly silenced in production builds so zero internal diagnostics,
 * stack details, or provider metadata leak to end-user browser consoles.
 */
const IS_DEV = import.meta.env.DEV;

export const logger = {
  debug(scope: string, message: string, meta?: unknown): void {
    if (!IS_DEV) return;
    if (meta !== undefined) {
      console.debug(`[OpenChess:${scope}] ${message}`, meta);
    } else {
      console.debug(`[OpenChess:${scope}] ${message}`);
    }
  },
  info(scope: string, message: string, meta?: unknown): void {
    if (!IS_DEV) return;
    if (meta !== undefined) {
      console.info(`[OpenChess:${scope}] ${message}`, meta);
    } else {
      console.info(`[OpenChess:${scope}] ${message}`);
    }
  },
  warn(scope: string, message: string, meta?: unknown): void {
    if (!IS_DEV) return;
    if (meta !== undefined) {
      console.warn(`[OpenChess:${scope}] ${message}`, meta);
    } else {
      console.warn(`[OpenChess:${scope}] ${message}`);
    }
  },
  error(scope: string, message: string, err?: unknown): void {
    if (!IS_DEV) return;
    if (err !== undefined) {
      console.error(`[OpenChess:${scope}] ${message}`, err);
    } else {
      console.error(`[OpenChess:${scope}] ${message}`);
    }
  },
};
