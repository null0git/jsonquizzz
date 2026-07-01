// Route prefetching — warms the lazy-chunk cache for the app's most-used
// pages so navigation feels instant after the first paint.
//
// Two entry points:
//   • prefetchTopRoutes()  — kicked off from App on idle after home mount.
//   • prefetchRoute(path)  — call on hover / focus of any nav link.
//
// Each importer here MUST match the dynamic import used in App.tsx so the
// browser hits the same chunk URL and reuses the module.

type Importer = () => Promise<unknown>;

const IMPORTERS: Record<string, Importer> = {
  "/prompt-templates": () => import("@/pages/PromptTemplates"),
  "/prompt-builder": () => import("@/pages/PromptBuilder"),
  "/how-to-use": () => import("@/pages/HowToUse"),
  "/faq": () => import("@/pages/FAQ"),
  "/learn": () => import("@/pages/Learn"),
  "/ai-quiz-kit": () => import("@/pages/AiQuizKitPage"),
  "/ratings-analytics": () => import("@/pages/RatingsAnalytics"),
  "/practice": () => import("@/pages/PracticeQuiz"),
  "/privacy-policy": () => import("@/pages/PrivacyPolicy"),
  "/terms": () => import("@/pages/Terms"),
};

const inflight = new Set<string>();

function matchKey(path: string): string | null {
  if (IMPORTERS[path]) return path;
  // Handle nested paths like /learn/foo or /practice/xyz.
  const first = "/" + (path.split("/")[1] ?? "");
  return IMPORTERS[first] ? first : null;
}

export function prefetchRoute(path: string): void {
  if (typeof window === "undefined") return;
  const key = matchKey(path);
  if (!key || inflight.has(key)) return;
  inflight.add(key);
  IMPORTERS[key]().catch(() => inflight.delete(key));
}

// Top routes worth warming immediately (ordered by observed traffic).
const TOP_ROUTES = [
  "/prompt-templates",
  "/how-to-use",
  "/faq",
  "/learn",
  "/ai-quiz-kit",
];

export function prefetchTopRoutes(): void {
  if (typeof window === "undefined") return;
  // Respect Data Saver / slow connections — don't burn bandwidth.
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData) return;
  if (conn?.effectiveType && /2g|slow-2g/.test(conn.effectiveType)) return;

  const ric =
    (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1500));

  ric(() => {
    for (const path of TOP_ROUTES) prefetchRoute(path);
  }, { timeout: 4000 });
}

/** Props helper for anchors/links that want hover + focus prefetching. */
export function prefetchHandlers(to: string) {
  const trigger = () => prefetchRoute(to);
  return { onMouseEnter: trigger, onFocus: trigger, onTouchStart: trigger };
}
