/** Logs an error from a route boundary. Kept as one function so a reporting service can be added here later. */
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  console.error("[Covenant Compass error]", error, context);
}
