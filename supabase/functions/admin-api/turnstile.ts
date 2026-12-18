export const ADMIN_TURNSTILE_ACTION = "admin_login";
export const ADMIN_TURNSTILE_HOSTNAMES = new Set(["jsonquizzz.site", "www.jsonquizzz.site"]);

// Fail closed; tokens are redeemed only here, never in the browser.
export async function verifyAdminTurnstile(
  token: unknown,
  secret: string,
  clientIp: string,
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (typeof token !== "string" || !token.trim() || token.length > 2048 || !secret) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (clientIp && clientIp !== "unknown") body.set("remoteip", clientIp);
    const response = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return result.success === true && result.action === ADMIN_TURNSTILE_ACTION &&
      ADMIN_TURNSTILE_HOSTNAMES.has(result.hostname);
  } catch {
    return false;
  }
}