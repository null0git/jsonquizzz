import { supabase } from "@/integrations/supabase/client";

const STORAGE_KEY = "jq_admin_session";

export interface AdminSession {
  token: string;
  email: string;
  username: string;
  savedAt: number;
}

export function getAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    // 7 day local check (server also enforces exp)
    if (Date.now() - parsed.savedAt > 7 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAdminSession(s: Omit<AdminSession, "savedAt">) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, savedAt: Date.now() }));
}

export function clearAdminSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export async function adminCall<T = any>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const session = getAdminSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (session) headers["Authorization"] = `Bearer ${session.token}`;

  console.debug("adminCall", { action, payload });

  const { data, error } = await supabase.functions.invoke("admin-api", {
    body: JSON.stringify({ action, ...payload }),
    headers,
  });
  
  console.debug("adminCall response", { data, error });
  
  if (error) {
    const msg =
      (data as any)?.error || (error as any)?.message || "Request failed";
    throw new Error(msg);
  }
  if (data && (data as any).error) throw new Error((data as any).error);
  return data as T;
}
