/* SaylientAI extension — tiny scoped logger.
 * Logs carry only event names, endpoint names and status codes.
 * Message text, transcripts and credentials are never logged. */

export interface Logger {
  info(event: string, detail?: string | number): void;
  warn(event: string, detail?: string | number): void;
}

export function createLogger(scope: string): Logger {
  return {
    info(event, detail) {
      if (detail === undefined) console.info(`[saylient:${scope}]`, event);
      else console.info(`[saylient:${scope}]`, event, detail);
    },
    warn(event, detail) {
      if (detail === undefined) console.warn(`[saylient:${scope}]`, event);
      else console.warn(`[saylient:${scope}]`, event, detail);
    },
  };
}
