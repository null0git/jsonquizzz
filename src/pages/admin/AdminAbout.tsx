import { useEffect, useState } from "react";
import { adminCall } from "@/lib/admin-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, ExternalLink, ArrowUp, ArrowDown } from "lucide-react";
import { SocialIcon } from "@/components/about/SocialIcon";
import { ABOUT_ICONS, type AboutLink, type AboutProfile } from "@/types/about";

const FIELDS: { key: keyof AboutProfile; visKey: keyof AboutProfile; label: string; multiline?: boolean; placeholder?: string }[] = [
  { key: "name", visKey: "name_visible", label: "Your name", placeholder: "Amir" },
  { key: "headline", visKey: "headline_visible", label: "Headline / role", placeholder: "Developer & educator" },
  { key: "avatar_url", visKey: "avatar_visible", label: "Photo URL", placeholder: "https://…/me.jpg" },
  { key: "bio", visKey: "bio_visible", label: "Short bio", multiline: true },
  { key: "why_built", visKey: "why_built_visible", label: "Why I built JsonQuizzz", multiline: true },
  { key: "mission", visKey: "mission_visible", label: "Mission", multiline: true },
  { key: "platform_info", visKey: "platform_info_visible", label: "About the platform", multiline: true },
  { key: "email", visKey: "email_visible", label: "Contact email", placeholder: "you@example.com" },
  { key: "location", visKey: "location_visible", label: "Location", placeholder: "Addis Ababa, Ethiopia" },
];

export default function AdminAbout() {
  const [profile, setProfile] = useState<AboutProfile | null>(null);
  const [links, setLinks] = useState<AboutLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await adminCall<{ profile: AboutProfile; links: AboutLink[] }>("get_about");
      setProfile(res.profile);
      setLinks(res.links || []);
    } catch (e: any) {
      toast({ title: "Failed to load", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const set = (patch: Partial<AboutProfile>) =>
    setProfile((p) => (p ? { ...p, ...patch } : p));

  const saveProfile = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await adminCall("update_about", profile as unknown as Record<string, unknown>);
      toast({ title: "About page saved" });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addLink = async () => {
    try {
      const res = await adminCall<{ link: AboutLink }>("create_about_link", {
        label: "New link", url: "https://", icon: "link", sort_order: links.length,
      });
      setLinks((l) => [...l, res.link]);
    } catch (e: any) {
      toast({ title: "Failed to add", description: e.message, variant: "destructive" });
    }
  };

  const saveLink = async (link: AboutLink) => {
    try {
      await adminCall("update_about_link", link as unknown as Record<string, unknown>);
      toast({ title: "Link saved" });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    }
  };

  const removeLink = async (id: string) => {
    try {
      await adminCall("delete_about_link", { id });
      setLinks((l) => l.filter((x) => x.id !== id));
    } catch (e: any) {
      toast({ title: "Delete failed", description: e.message, variant: "destructive" });
    }
  };

  const patchLink = (id: string, patch: Partial<AboutLink>) =>
    setLinks((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= links.length) return;
    const next = [...links];
    [next[index], next[target]] = [next[target], next[index]];
    const reordered = next.map((l, i) => ({ ...l, sort_order: i }));
    setLinks(reordered);
    await Promise.all(
      reordered.map((l) => adminCall("update_about_link", { id: l.id, sort_order: l.sort_order })),
    ).catch(() => toast({ title: "Reorder failed", variant: "destructive" }));
  };

  if (loading) return <p className="text-muted-foreground animate-pulse">Loading…</p>;
  if (!profile) return <p className="text-muted-foreground">No About record found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">About page</h1>
          <p className="text-sm text-muted-foreground">
            Every item has its own show/hide switch. Hidden items never reach visitors.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href="/about" target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" /> View page
            </a>
          </Button>
          <Button size="sm" onClick={saveProfile} disabled={saving}>
            <Save className="h-4 w-4 mr-2" /> {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Page visibility</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor="page_visible">Show the About page publicly</Label>
            <p className="text-xs text-muted-foreground">
              When off, /about shows an unavailable notice and is excluded from search engines.
            </p>
          </div>
          <Switch
            id="page_visible"
            checked={profile.page_visible}
            onCheckedChange={(v) => set({ page_visible: v })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Your information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {FIELDS.map((f) => (
            <div key={String(f.key)} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor={String(f.key)}>{f.label}</Label>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{profile[f.visKey] ? "Shown" : "Hidden"}</span>
                  <Switch
                    checked={Boolean(profile[f.visKey])}
                    onCheckedChange={(v) => set({ [f.visKey]: v } as Partial<AboutProfile>)}
                    aria-label={`Show ${f.label}`}
                  />
                </div>
              </div>
              {f.multiline ? (
                <Textarea
                  id={String(f.key)}
                  rows={4}
                  value={String(profile[f.key] ?? "")}
                  placeholder={f.placeholder}
                  onChange={(e) => set({ [f.key]: e.target.value } as Partial<AboutProfile>)}
                />
              ) : (
                <Input
                  id={String(f.key)}
                  value={String(profile[f.key] ?? "")}
                  placeholder={f.placeholder}
                  onChange={(e) => set({ [f.key]: e.target.value } as Partial<AboutProfile>)}
                />
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Social & profile links</CardTitle>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Section {profile.links_visible ? "shown" : "hidden"}</span>
              <Switch
                checked={profile.links_visible}
                onCheckedChange={(v) => set({ links_visible: v })}
                aria-label="Show links section"
              />
            </div>
            <Button size="sm" variant="outline" onClick={addLink}>
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {links.length === 0 && (
            <p className="text-sm text-muted-foreground">No links yet — add GitHub, LinkedIn, X, Telegram…</p>
          )}
          {links.map((l, i) => (
            <div key={l.id} className="rounded-lg border p-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-[9rem_1fr_1fr]">
                <Select value={l.icon} onValueChange={(v) => patchLink(l.id, { icon: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ABOUT_ICONS.map((ic) => (
                      <SelectItem key={ic} value={ic}>
                        <span className="flex items-center gap-2">
                          <SocialIcon name={ic} className="h-4 w-4" /> {ic}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={l.label}
                  placeholder="Label (GitHub)"
                  onChange={(e) => patchLink(l.id, { label: e.target.value })}
                />
                <Input
                  value={l.url}
                  placeholder="https://github.com/you"
                  onChange={(e) => patchLink(l.id, { url: e.target.value })}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{l.is_visible ? "Shown" : "Hidden"}</span>
                  <Switch
                    checked={l.is_visible}
                    onCheckedChange={(v) => patchLink(l.id, { is_visible: v })}
                    aria-label={`Show ${l.label}`}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => move(i, -1)} aria-label="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => move(i, 1)} aria-label="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => saveLink(l)}>
                    <Save className="h-4 w-4 mr-1" /> Save
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => removeLink(l.id)} aria-label="Delete link">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
