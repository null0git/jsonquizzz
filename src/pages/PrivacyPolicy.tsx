import { Link } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <ThemeProvider>
      <SEO
        canonicalUrl="/privacy-policy"
        title="Privacy Policy"
        description="JsonQuizzz privacy policy: what data we collect, how we use it, cookies, third-party advertising, and your rights."
      />
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card sticky top-0 z-10">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild className="rounded-full">
                <Link to="/" aria-label="Back to home"><ArrowLeft className="h-5 w-5" /></Link>
              </Button>
              <h1 className="text-lg sm:text-xl font-bold">Privacy Policy</h1>
            </div>
            <DarkModeToggle />
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8 prose prose-sm sm:prose-base dark:prose-invert">
          <p className="text-muted-foreground">Last updated: May 11, 2026</p>

          <h2>1. Introduction</h2>
          <p>JsonQuizzz ("we", "us") operates <a href="https://www.jsonquizzz.site">https://www.jsonquizzz.site</a>. This policy explains what information we collect and how we handle it.</p>

          <h2>2. Information We Collect</h2>
          <ul>
            <li><strong>Quiz content:</strong> JSON you paste is processed in your browser. Shared quizzes are stored on our backend with a short-lived 16-character ID and auto-expire after 48 hours.</li>
            <li><strong>Ratings &amp; feedback:</strong> Optional name and feedback you submit through the rating form.</li>
            <li><strong>Analytics:</strong> Aggregated, anonymous usage statistics to improve the product.</li>
            <li><strong>IP address:</strong> Used briefly for rate-limiting via Cloudflare headers; not retained.</li>
          </ul>

          <h2>3. Cookies &amp; Advertising</h2>
          <p>We use Google AdSense and other third-party ad networks (e.g. Profitable CPM Rate Network) which may set cookies to serve personalized ads. You can opt out via <a href="https://adssettings.google.com" rel="noopener nofollow">Google Ads Settings</a>.</p>

          <h2>4. How We Use Information</h2>
          <p>To deliver quiz functionality, prevent abuse, display testimonials, and show advertising that supports the free service.</p>

          <h2>5. Data Sharing</h2>
          <p>We do not sell personal data. Limited data may be shared with infrastructure providers (Lovable Cloud, Cloudflare) and ad partners as needed to operate the site.</p>

          <h2>6. Your Rights</h2>
          <p>You may request deletion of any rating/feedback you submitted by emailing <a href="mailto:jsonquizzz@gmail.com">jsonquizzz@gmail.com</a>.</p>

          <h2>7. Children</h2>
          <p>JsonQuizzz is not directed at children under 13.</p>

          <h2>8. Changes</h2>
          <p>We may update this policy. Continued use after changes constitutes acceptance.</p>

          <h2>9. Contact</h2>
          <p>Questions? Email <a href="mailto:jsonquizzz@gmail.com">jsonquizzz@gmail.com</a>.</p>

          <p><Link to="/terms">View Terms of Service</Link></p>
        </main>
      </div>
    </ThemeProvider>
  );
}
