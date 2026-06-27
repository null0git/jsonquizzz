/**
 * Lightweight fallback shown while a lazy-loaded route chunk is being fetched.
 * Intentionally minimal — no layout shift, no spinner flash on fast networks.
 */
export function RouteFallback() {
  return (
    <div
      className="min-h-screen bg-background"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading…</span>
    </div>
  );
}
