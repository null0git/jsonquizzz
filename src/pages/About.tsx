import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { SEO } from '@/components/SEO';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { SocialIcon } from '@/components/about/SocialIcon';
import type { AboutLink, AboutProfile } from '@/types/about';

export default function About() {
  const [profile, setProfile] = useState<AboutProfile | null>(null);
  const [links, setLinks] = useState<AboutLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [{ data: p }, { data: l }] = await Promise.all([
        (supabase as any).from('about_profile').select('*').limit(1).maybeSingle(),
        (supabase as any).from('about_links').select('*').order('sort_order', { ascending: true }),
      ]);
      setProfile((p as AboutProfile) ?? null);
      setLinks(((l as AboutLink[]) ?? []).filter((x) => x.is_visible));
      setLoading(false);
    };
    load();
  }, []);

  const hidden = !loading && (!profile || !profile.page_visible);

  return (
    <ThemeProvider>
      <SEO
        canonicalUrl="/about"
        title="About | JsonQuizzz"
        description="About the creator of JsonQuizzz and why this free JSON-powered quiz platform was built."
        noIndex={hidden}
      />
      <div className="min-h-screen bg-background transition-colors duration-300 overflow-x-hidden">
        <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-3xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
            <Button variant="ghost" size="icon" asChild className="rounded-full">
              <Link to="/" aria-label="Back to home"><ArrowLeft className="h-5 w-5" /></Link>
            </Button>
            <h1 className="text-base sm:text-lg font-bold truncate">About</h1>
            <DarkModeToggle />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          {loading && <p className="text-muted-foreground animate-pulse">Loading…</p>}

          {hidden && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                <p>This page isn't available right now.</p>
              </CardContent>
            </Card>
          )}

          {!loading && profile && profile.page_visible && (
            <>
              <Card>
                <CardContent className="p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  {profile.avatar_visible && profile.avatar_url && (
                    <img
                      src={profile.avatar_url}
                      alt={profile.name_visible && profile.name ? profile.name : 'Profile photo'}
                      loading="lazy"
                      className="h-24 w-24 rounded-full object-cover border flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0 space-y-2">
                    {profile.name_visible && profile.name && (
                      <h2 className="text-2xl font-bold break-words">{profile.name}</h2>
                    )}
                    {profile.headline_visible && profile.headline && (
                      <p className="text-primary font-medium break-words">{profile.headline}</p>
                    )}
                    {profile.bio_visible && profile.bio && (
                      <p className="text-muted-foreground whitespace-pre-wrap break-words">{profile.bio}</p>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center sm:justify-start text-sm text-muted-foreground pt-1">
                      {profile.location_visible && profile.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" /> {profile.location}
                        </span>
                      )}
                      {profile.email_visible && profile.email && (
                        <a
                          href={`mailto:${profile.email}`}
                          className="inline-flex items-center gap-1.5 hover:text-foreground underline-offset-2 hover:underline break-all"
                        >
                          <Mail className="h-4 w-4" /> {profile.email}
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {profile.links_visible && links.length > 0 && (
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-3">Find me online</h3>
                    <div className="flex flex-wrap gap-2">
                      {links.map((l) => (
                        <a
                          key={l.id}
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer me"
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm hover:bg-muted transition-colors max-w-full"
                        >
                          <SocialIcon name={l.icon} className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{l.label || l.url}</span>
                        </a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Section title="Why I built JsonQuizzz" body={profile.why_built} show={profile.why_built_visible} />
              <Section title="Mission" body={profile.mission} show={profile.mission_visible} />
              <Section title="About the platform" body={profile.platform_info} show={profile.platform_info_visible} />
            </>
          )}
        </div>

        <footer className="border-t mt-8 py-6 px-4 text-center text-xs sm:text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} JsonQuizzz ·{' '}
            <a href="/" className="hover:text-foreground underline-offset-2 hover:underline">Home</a>
          </p>
        </footer>
      </div>
    </ThemeProvider>
  );
}

function Section({ title, body, show }: { title: string; body: string; show: boolean }) {
  if (!show || !body?.trim()) return null;
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground whitespace-pre-wrap break-words leading-relaxed">{body}</p>
      </CardContent>
    </Card>
  );
}
