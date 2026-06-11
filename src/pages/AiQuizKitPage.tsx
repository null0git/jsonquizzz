import { Link } from "react-router-dom";
import { ArrowLeft, BookOpenCheck } from "lucide-react";
import { ThemeProvider } from "@/context/ThemeContext";
import { SEO } from "@/components/SEO";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { Button } from "@/components/ui/button";
import AiQuizKit from "@/components/AiQuizKit";

export default function AiQuizKitPage() {
  return (
    <ThemeProvider>
      <SEO
        title="AI Quiz Authoring Kit — Teach Any AI to Build JsonQuizzz Quizzes"
        description="Download the JsonQuizzz schema spec for NotebookLM, ChatGPT, Gemini or Claude. Generate valid quiz JSON for all 19 question types with one easy prompt."
        canonicalUrl="/ai-quiz-kit"
      />
      <div className="min-h-screen bg-background">
        <header className="border-b sticky top-0 z-30 bg-background/95 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/prompt-templates"><ArrowLeft className="h-4 w-4 mr-1" /> Templates</Link>
            </Button>
            <div className="flex-1 flex items-center gap-2 font-semibold text-sm">
              <BookOpenCheck className="h-4 w-4 text-primary" />
              AI Quiz Kit
            </div>
            <DarkModeToggle />
          </div>
        </header>
        <main className="max-w-6xl mx-auto p-4 sm:p-6">
          <AiQuizKit />
        </main>
      </div>
    </ThemeProvider>
  );
}
