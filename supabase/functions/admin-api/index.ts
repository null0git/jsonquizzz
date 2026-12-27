import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { verifyAdminTurnstile } from "./turnstile.ts";
import { APK_BUCKET, apkFileError, isOwnedApkPath, isSafeDownloadUrl } from "./android-validation.ts";
import { prepareTrackedAndroidDownload } from "./android-download.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64urlEncode(bytes: Uint8Array | ArrayBuffer): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function b64urlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function hmacKey() {
  const base = enc.encode("admin-session::" + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const digest = await crypto.subtle.digest("SHA-256", base);
  return crypto.subtle.importKey("raw", digest, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

async function signSession(payload: Record<string, unknown>) {
  const key = await hmacKey();
  const body = b64urlEncode(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(body));
  return `${body}.${b64urlEncode(sig)}`;
}

async function verifySession(token: string | null): Promise<Record<string, unknown> | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const key = await hmacKey();
  const ok = await crypto.subtle.verify("HMAC", key, b64urlDecode(sig), enc.encode(body));
  if (!ok) return null;
  try {
    const payload = JSON.parse(dec.decode(b64urlDecode(body))) as Record<string, unknown>;
    if (typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || `c-${Date.now().toString(36)}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const parsedAction = z.object({ action: z.string().min(1).max(64) }).safeParse(body);
  if (!parsedAction.success) return json({ error: "Invalid action", fields: parsedAction.error.flatten().fieldErrors }, 400);
  const action = parsedAction.data.action;

  const clientIp =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (action === "login") {
    const secret = Deno.env.get("TURNSTILE_SECRET");
    if (!secret) return json({ error: "Sign-in verification is unavailable. Please try again later." }, 503);
    const verified = await verifyAdminTurnstile(body["cf-turnstile-response"], secret, clientIp);
    if (!verified) return json({ error: "Verification failed or expired. Please verify again." }, 403);
    const parsed = z.object({
      identifier: z.string().trim().min(1).max(255),
      password: z.string().min(1).max(4096),
    }).safeParse(body);
    if (!parsed.success) return json({ error: "Invalid credentials", fields: parsed.error.flatten().fieldErrors }, 400);
    const { identifier, password } = parsed.data;

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("admin_login_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("client_ip", clientIp)
      .gte("attempted_at", oneHourAgo);
    if ((count ?? 0) >= 10) return json({ error: "Too many attempts. Try again later." }, 429);
    await supabase.from("admin_login_rate_limits").insert({ client_ip: clientIp });

    const { data: row } = await supabase
      .from("admin_credentials")
      .select("id,email,username,password_hash")
      .or(`email.eq.${identifier},username.eq.${identifier}`)
      .maybeSingle();
    if (!row) return json({ error: "Invalid credentials" }, 401);

    const { data: verifyRows } = await supabase.rpc("verify_admin_password", {
      p_identifier: identifier,
      p_password: password,
    });
    if (verifyRows !== true) return json({ error: "Invalid credentials" }, 401);

    const exp = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;
    const token = await signSession({ sub: row.id, email: row.email, username: row.username, exp });
    return json({ token, email: row.email, username: row.username });
  }

  // Public download authorization never exposes a disabled or unfinished APK.
  if (action === "get_android_download") {
    const parsedRequest = z.object({ request_id: z.string().uuid() }).safeParse(body);
    if (!parsedRequest.success) return json({ error: "A valid download request identifier is required." }, 400);
    const { data, error } = await supabase.from("android_app_settings").select("*").eq("id", true).eq("enabled", true).maybeSingle();
    if (error) return json({ error: "Download is temporarily unavailable." }, 503);
    if (!data) return json({ error: "The Android download is not available." }, 404);
    try {
      const result = await prepareTrackedAndroidDownload(data, parsedRequest.data.request_id,
        async (path) => {
          const { data: signed, error: signError } = await supabase.storage.from(APK_BUCKET).createSignedUrl(path, 60, { download: "JsonQuizzz.apk" });
          return signError ? null : signed.signedUrl;
        },
        async (requestId, source) => {
          const { data: total, error: countError } = await supabase.rpc("record_android_download", { p_request_id: requestId, p_source: source });
          if (countError) throw new Error("Could not record download");
          return Number(total);
        });
      if (!result) return json({ error: "The Android download is not available." }, 404);
      return json(result);
    } catch {
      return json({ error: "The download could not be prepared. Please try again." }, 503);
    }
  }

  const authHeader = req.headers.get("authorization") || "";
  const sessionToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7)
    : (body.session as string | undefined) || null;
  const session = await verifySession(sessionToken);
  if (!session) return json({ error: "Unauthorized" }, 401);

  try {
    switch (action) {
      case "get_android_settings": {
        const { data, error } = await supabase.from("android_app_settings").select("*").eq("id", true).single();
        if (error) return json({ error: error.message }, 500);
        return json({ settings: data });
      }
      case "prepare_android_upload": {
        const parsed = z.object({ file_name: z.string().min(1).max(255), file_size: z.number().int().positive() }).safeParse(body);
        if (!parsed.success) return json({ error: "Choose a valid APK file." }, 400);
        const invalid = apkFileError(parsed.data.file_name, parsed.data.file_size);
        if (invalid) return json({ error: invalid }, 400);
        const path = `${session.sub}/${crypto.randomUUID()}.apk`;
        const { data, error } = await supabase.storage.from(APK_BUCKET).createSignedUploadUrl(path);
        if (error) return json({ error: "Could not prepare the upload. Please try again." }, 500);
        return json({ path, token: data.token, bucket: APK_BUCKET });
      }
      case "save_android_settings": {
        const parsed = z.object({
          enabled: z.boolean(), source: z.enum(["link", "upload"]),
          download_url: z.string().trim().max(2048).default(""),
          apk_path: z.string().max(255).default(""),
          file_name: z.string().max(255).default(""),
        }).safeParse(body);
        if (!parsed.success) return json({ error: "Invalid Android download settings." }, 400);
        const input = parsed.data;
        const row = { ...input, id: true, file_size: null as number | null, updated_at: new Date().toISOString() };
        if (input.source === "link") {
          if ((input.enabled || input.download_url) && !isSafeDownloadUrl(input.download_url)) return json({ error: "Enter a full HTTPS direct download link without embedded credentials." }, 400);
          row.apk_path = ""; row.file_name = "";
        } else {
          if (!isOwnedApkPath(input.apk_path, String(session.sub))) return json({ error: "Upload an APK before saving." }, 400);
          const { data: info, error } = await supabase.storage.from(APK_BUCKET).info(input.apk_path);
          if (error || !info) return json({ error: "The upload has not finished. Please upload again before saving." }, 400);
          const size = Number(info.size ?? info.metadata?.size);
          const invalid = apkFileError(input.file_name, size);
          if (invalid) return json({ error: invalid }, 400);
          row.file_size = size; row.download_url = "";
        }
        const { data, error } = await supabase.from("android_app_settings").upsert(row).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ settings: data });
      }
      case "update_credentials": {
        const email = String(body.email || "").trim().slice(0, 255);
        const username = String(body.username || "").trim().slice(0, 100);
        const newPassword = body.new_password ? String(body.new_password) : null;
        const currentPassword = String(body.current_password || "");
        if (!email || !username) return json({ error: "Email and username required" }, 400);

        const { data: ok } = await supabase.rpc("verify_admin_password", {
          p_identifier: session.email as string,
          p_password: currentPassword,
        });
        if (ok !== true) return json({ error: "Current password incorrect" }, 401);

        const updates: Record<string, unknown> = { email, username };
        if (newPassword) {
          if (newPassword.length < 8) return json({ error: "Password must be 8+ chars" }, 400);
          const { data: hashed } = await supabase.rpc("hash_admin_password", { p_password: newPassword });
          updates.password_hash = hashed;
        }
        const { error: upErr } = await supabase
          .from("admin_credentials").update(updates).eq("id", session.sub as string);
        if (upErr) return json({ error: upErr.message }, 500);
        return json({ success: true });
      }

      // ---- Courses ----
      case "list_courses": {
        const { data, error } = await supabase
          .from("courses").select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (error) return json({ error: error.message }, 500);
        return json({ courses: data });
      }
      case "create_course": {
        const title = String(body.title || "Untitled course").slice(0, 200);
        const slug = slugify(body.slug || title) + "-" + Math.random().toString(36).slice(2, 7);
        const { data, error } = await supabase
          .from("courses").insert({ title, slug, status: "draft" }).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ course: data });
      }
      case "update_course": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const allowed = [
          "title","slug","description","thumbnail_url","banner_url","difficulty",
          "duration_minutes","tags","categories","author_name","status","is_featured",
          "prerequisites","enforce_prerequisites","materials","sort_order",
        ];
        const patch: Record<string, unknown> = {};
        for (const k of allowed) if (k in body) patch[k] = body[k];
        if (patch.slug) patch.slug = slugify(String(patch.slug));
        const { data, error } = await supabase
          .from("courses").update(patch).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ course: data });
      }
      case "delete_course": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const { error } = await supabase.from("courses").delete().eq("id", id);
        if (error) return json({ error: error.message }, 500);
        return json({ success: true });
      }

      // ---- Modules ----
      case "list_modules": {
        const courseId = String(body.course_id || "");
        if (!courseId) return json({ error: "Missing course_id" }, 400);
        const { data, error } = await supabase
          .from("course_modules").select("*").eq("course_id", courseId)
          .order("sort_order", { ascending: true });
        if (error) return json({ error: error.message }, 500);
        return json({ modules: data || [] });
      }
      case "create_module": {
        const courseId = String(body.course_id || "");
        const title = String(body.title || "Untitled module").slice(0, 200);
        const description = body.description ? String(body.description).slice(0, 1000) : null;
        if (!courseId) return json({ error: "Missing course_id" }, 400);
        // Auto-assign next sort_order
        const { data: existing } = await supabase
          .from("course_modules").select("sort_order").eq("course_id", courseId)
          .order("sort_order", { ascending: false }).limit(1);
        const nextOrder = ((existing?.[0]?.sort_order) ?? -1) + 1;
        const { data, error } = await supabase
          .from("course_modules")
          .insert({ course_id: courseId, title, description, sort_order: nextOrder })
          .select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ module: data });
      }
      case "update_module": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const allowed = ["title", "description", "sort_order"];
        const patch: Record<string, unknown> = {};
        for (const k of allowed) if (k in body) patch[k] = body[k];
        const { data, error } = await supabase
          .from("course_modules").update(patch).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ module: data });
      }
      case "delete_module": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const { error } = await supabase.from("course_modules").delete().eq("id", id);
        if (error) return json({ error: error.message }, 500);
        return json({ success: true });
      }

      // ---- Lessons ----
      case "list_lessons": {
        const moduleId = String(body.module_id || "");
        if (!moduleId) return json({ error: "Missing module_id" }, 400);
        const { data, error } = await supabase
          .from("lessons").select("*").eq("module_id", moduleId)
          .order("sort_order", { ascending: true });
        if (error) return json({ error: error.message }, 500);
        return json({ lessons: data || [] });
      }
      case "create_lesson": {
        const moduleId = String(body.module_id || "");
        const title = String(body.title || "Untitled lesson").slice(0, 200);
        if (!moduleId) return json({ error: "Missing module_id" }, 400);
        const { data: existing } = await supabase
          .from("lessons").select("sort_order").eq("module_id", moduleId)
          .order("sort_order", { ascending: false }).limit(1);
        const nextOrder = ((existing?.[0]?.sort_order) ?? -1) + 1;
        const { data, error } = await supabase
          .from("lessons")
          .insert({
            module_id: moduleId, title, content: "", content_type: "markdown",
            sort_order: nextOrder, duration_minutes: 0,
          })
          .select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ lesson: data });
      }
      case "update_lesson": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const allowed = [
          "title","description","content","content_type","sort_order",
          "duration_minutes","video_url","embedded_quiz",
        ];
        const patch: Record<string, unknown> = {};
        for (const k of allowed) if (k in body) patch[k] = body[k];
        const { data, error } = await supabase
          .from("lessons").update(patch).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ lesson: data });
      }
      case "delete_lesson": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const { error } = await supabase.from("lessons").delete().eq("id", id);
        if (error) return json({ error: error.message }, 500);
        return json({ success: true });
      }

      // ---- About page ----
      case "get_about": {
        let { data: profile } = await supabase
          .from("about_profile").select("*").limit(1).maybeSingle();
        if (!profile) {
          const { data: created, error: cErr } = await supabase
            .from("about_profile").insert({}).select().single();
          if (cErr) return json({ error: cErr.message }, 500);
          profile = created;
        }
        const { data: links, error } = await supabase
          .from("about_links").select("*").order("sort_order", { ascending: true });
        if (error) return json({ error: error.message }, 500);
        return json({ profile, links: links || [] });
      }
      case "update_about": {
        const textFields = [
          "name","headline","avatar_url","bio","why_built","mission",
          "platform_info","email","location",
        ];
        const boolFields = [
          "page_visible","name_visible","headline_visible","avatar_visible","bio_visible",
          "why_built_visible","mission_visible","platform_info_visible","email_visible",
          "location_visible","links_visible",
        ];
        const patch: Record<string, unknown> = {};
        for (const k of textFields) if (k in body) patch[k] = String(body[k] ?? "").slice(0, 8000);
        for (const k of boolFields) if (k in body) patch[k] = Boolean(body[k]);

        const { data: existing } = await supabase
          .from("about_profile").select("id").limit(1).maybeSingle();
        if (!existing) {
          const { data, error } = await supabase
            .from("about_profile").insert(patch).select().single();
          if (error) return json({ error: error.message }, 500);
          return json({ profile: data });
        }
        const { data, error } = await supabase
          .from("about_profile").update(patch).eq("id", existing.id).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ profile: data });
      }
      case "create_about_link": {
        const row = {
          label: String(body.label || "").slice(0, 100),
          url: String(body.url || "").slice(0, 1000),
          icon: String(body.icon || "link").slice(0, 40),
          sort_order: Number(body.sort_order ?? 0) || 0,
          is_visible: body.is_visible === undefined ? true : Boolean(body.is_visible),
        };
        const { data, error } = await supabase
          .from("about_links").insert(row).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ link: data });
      }
      case "update_about_link": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const patch: Record<string, unknown> = {};
        if ("label" in body) patch.label = String(body.label ?? "").slice(0, 100);
        if ("url" in body) patch.url = String(body.url ?? "").slice(0, 1000);
        if ("icon" in body) patch.icon = String(body.icon ?? "link").slice(0, 40);
        if ("sort_order" in body) patch.sort_order = Number(body.sort_order) || 0;
        if ("is_visible" in body) patch.is_visible = Boolean(body.is_visible);
        const { data, error } = await supabase
          .from("about_links").update(patch).eq("id", id).select().single();
        if (error) return json({ error: error.message }, 500);
        return json({ link: data });
      }
      case "delete_about_link": {
        const id = String(body.id || "");
        if (!id) return json({ error: "Missing id" }, 400);
        const { error } = await supabase.from("about_links").delete().eq("id", id);
        if (error) return json({ error: error.message }, 500);
        return json({ success: true });
      }

      // ---- Storage ----

      case "create_upload_url": {
        const path = String(body.path || "").replace(/^\/+/, "").slice(0, 256);
        if (!path) return json({ error: "Missing path" }, 400);
        const { data, error } = await supabase.storage
          .from("course-media").createSignedUploadUrl(path);
        if (error) return json({ error: error.message }, 500);
        const { data: pub } = supabase.storage.from("course-media").getPublicUrl(path);
        return json({ signed: data, publicUrl: pub.publicUrl });
      }

      default:
        return json({ error: `Unknown action: ${action}` }, 400);
    }
  } catch (e) {
    console.error("admin-api error", e);
    return json({ error: String(e) }, 500);
  }
});
