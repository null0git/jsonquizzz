import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const SITE_KEY = "0x4AAAAAAG1a0TD7ffIKkaj2";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const HOSTNAMES = new Set(["jsonquizzz.site", "www.jsonquizzz.site"]);

type WidgetOptions = {
  sitekey: string;
  action: string;
  theme: "auto";
  size: "flexible" | "compact";
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
  "timeout-callback": () => void;
};
type TurnstileAPI = {
  render: (container: HTMLElement, options: WidgetOptions) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileAPI }
}

let scriptPromise: Promise<void> | undefined;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (window.turnstile) resolve();
        else { script.remove(); reject(new Error("Verification could not load")); }
      };
      script.onerror = () => { script.remove(); reject(new Error("Verification could not load")); };
      document.head.appendChild(script);
    }).catch((error) => { scriptPromise = undefined; throw error; });
  }
  return scriptPromise;
}

export interface AdminTurnstileHandle { reset: () => void }

export const AdminTurnstile = forwardRef<AdminTurnstileHandle, { onToken: (token: string) => void }>(
  function AdminTurnstile({ onToken }, ref) {
    const container = useRef<HTMLDivElement>(null);
    const widgetId = useRef<string>();
    const tokenCallback = useRef(onToken);
    tokenCallback.current = onToken;
    const [status, setStatus] = useState<"loading" | "ready" | "verified" | "error">("loading");
    const [attempt, setAttempt] = useState(0);
    const allowed = HOSTNAMES.has(window.location.hostname);

    useImperativeHandle(ref, () => ({ reset: () => {
      tokenCallback.current("");
      if (widgetId.current !== undefined) {
        try { window.turnstile?.reset(widgetId.current); setStatus("ready"); }
        catch { setStatus("error"); }
      }
    } }), []);

    useEffect(() => {
      if (!allowed) return;
      let cancelled = false;
      tokenCallback.current("");
      setStatus("loading");
      const invalidate = (next: "ready" | "error") => {
        if (cancelled) return;
        tokenCallback.current("");
        setStatus(next);
      };
      loadTurnstile().then(() => {
        if (cancelled || !container.current || !window.turnstile) return;
        setStatus("ready");
        widgetId.current = window.turnstile.render(container.current, {
          sitekey: SITE_KEY,
          action: "admin_login",
          theme: "auto",
          size: container.current.clientWidth < 300 ? "compact" : "flexible",
          callback: (token) => {
            if (cancelled) return;
            tokenCallback.current(token);
            setStatus("verified");
          },
          "expired-callback": () => invalidate("ready"),
          "timeout-callback": () => invalidate("ready"),
          "error-callback": () => invalidate("error"),
        });
      }).catch(() => { if (!cancelled) invalidate("error"); });
      return () => {
        cancelled = true;
        tokenCallback.current("");
        if (widgetId.current !== undefined) {
          window.turnstile?.remove(widgetId.current);
          widgetId.current = undefined;
        }
      };
    }, [allowed, attempt]);

    if (!allowed) return (
      <p role="status" className="text-sm text-muted-foreground">
        Admin sign-in verification is available only on jsonquizzz.site or www.jsonquizzz.site. Open your custom-domain website to sign in.
      </p>
    );

    return (
      <div className="min-w-0 space-y-2" aria-label="Sign-in verification">
        <div ref={container} className="flex w-full min-w-0 justify-center" />
        <p role="status" className="text-sm text-muted-foreground">
          {status === "loading" ? "Loading sign-in verification…" :
            status === "verified" ? "Verification complete." :
            status === "error" ? "Verification could not complete. Please try again." :
            "Complete verification before signing in."}
        </p>
        {status === "error" && <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>Retry verification</Button>}
      </div>
    );
  },
);