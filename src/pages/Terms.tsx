import { Link } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function Terms() {
  return (
    <ThemeProvider>
      <SEO
        canonicalUrl="/terms"
        title="Terms of Service"
        description="JsonQuizzz terms of service: usage rules, intellectual property, disclaimers, and limitation of liability."
      />
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card sticky top-0 z-10">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild className="rounded-full">
                <Link to="/" aria-label="Back to home"><ArrowLeft className="h-5 w-5" /></Link>
              </Button>
              <h1 className="text-lg sm:text-xl font-bold">Terms of Service</h1>
            </div>
            <DarkModeToggle />
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8 prose prose-sm sm:prose-base dark:prose-invert">
          <p className="text-muted-foreground">Last updated: May 11, 2026</p>

          <h2>1. Acceptance</h2>
          <p>By accessing <a href="https://www.jsonquizzz.site">https://www.jsonquizzz.site</a> you agree to these Terms.</p>

          <h2>2. Service</h2>
          <p>JsonQuizzz is a free tool to render interactive quizzes from JSON. Provided "as is" without warranties.</p>

          <h2>3. Acceptable Use</h2>
          <ul>
            <li>No abusive, illegal, or harmful content.</li>
            <li>No attempts to circumvent rate limits or compromise security.</li>
            <li>No automated scraping or excessive load on shared infrastructure.</li>
          </ul>

          <h2>4. Intellectual Property</h2>
          <p>You retain ownership of the JSON content you submit. The JsonQuizzz brand, code, and design are owned by us.</p>

          <h2>5. Shared Quizzes</h2>
          <p>Shared quiz links auto-expire after 48 hours. Do not rely on them for permanent storage.</p>

          <h2>6. Advertising</h2>
          <p>The site is supported by third-party ads. We are not responsible for advertiser content.</p>

          <h2>7. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, JsonQuizzz is not liable for any indirect, incidental, or consequential damages.</p>

          <h2>8. Changes</h2>
          <p>We may revise these Terms; continued use indicates acceptance.</p>

          <h2>9. Contact</h2>
          <p>Email <a href="mailto:jsonquizzz@gmail.com">jsonquizzz@gmail.com</a>.</p>

          <p><Link to="/privacy-policy">View Privacy Policy</Link></p>
        </main>
      </div>
    </ThemeProvider>
  );
}
