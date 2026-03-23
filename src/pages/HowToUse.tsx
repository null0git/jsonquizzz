import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, FileJson, Play, Share2, BarChart3, Sparkles, CheckCircle2, Lightbulb, Clock, Shuffle, Eye } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/context/ThemeContext';

interface Step {
  number: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
  tip?: string;
}

const steps: Step[] = [
  {
    number: 1,
    title: 'Prepare Your Quiz JSON',
    description: 'Create or generate a JSON file that follows the JsonQuizzz schema. You can write it manually, use AI tools, or copy one of our sample templates.',
    icon: <FileJson className="h-6 w-6" />,
    details: [
      'Every quiz needs a quizId (unique string), a title, a mode ("practice" or "test"), and a sections array.',
      'Each section contains a type (e.g. "multiple-choice", "true-false", "matching"), a title, and a questions array.',
      'Questions include the prompt (question text), options or answer fields depending on the type, and optionally hint, explanation, and points.',
      'Use our Prompt Templates page to generate quizzes instantly with ChatGPT, Gemini, or any AI assistant.',
    ],
    tip: 'Start with the sample templates on the home page to understand the format before writing your own.',
  },
  {
    number: 2,
    title: 'Load Your Quiz',
    description: 'Paste your JSON into the editor on the home page, or upload a .json file using the file upload tab.',
    icon: <Play className="h-6 w-6" />,
    details: [
      'Switch between the "Paste JSON" and "Upload File" tabs on the home page.',
      'The validator checks your JSON in real time and highlights any errors before loading.',
      'If valid, click "Load Quiz" to start the interactive quiz immediately.',
      'Large quizzes with many sections and questions are fully supported.',
    ],
    tip: 'If you see a validation error, check for missing commas, mismatched brackets, or unsupported question types.',
  },
  {
    number: 3,
    title: 'Take the Quiz',
    description: 'Answer questions interactively with instant feedback, hints, and detailed explanations.',
    icon: <CheckCircle2 className="h-6 w-6" />,
    details: [
      'In Practice mode, hints appear before answering and explanations show after each submission.',
      'In Test mode, you answer all questions first, then see results at the end. Timers and skipping are available.',
      'Partial credit is awarded for multi-select, ordering, and fill-in-the-blank questions.',
      'Navigate between sections using the progress bar at the top.',
    ],
    tip: 'Use Practice mode for studying and Test mode for self-assessment.',
  },
  {
    number: 4,
    title: 'Review Your Results',
    description: 'After completing the quiz, review a detailed breakdown of your performance.',
    icon: <BarChart3 className="h-6 w-6" />,
    details: [
      'See your total score, percentage, and points earned vs. total points available.',
      'View per-question results with correct answers and your responses.',
      'Track time spent on the entire quiz and individual sections.',
      'Export your results as a PDF for record-keeping.',
    ],
  },
  {
    number: 5,
    title: 'Share with Others',
    description: 'Generate a shareable link so anyone can practice the same quiz without needing the JSON.',
    icon: <Share2 className="h-6 w-6" />,
    details: [
      'Click the "Share" button after loading a quiz to generate a unique practice link.',
      'Share via direct link, QR code, or by downloading the JSON file.',
      'Shared quizzes are stored securely and expire automatically after 48 hours.',
      'Recipients can take the quiz immediately — no signup or account required.',
    ],
    tip: 'Shared links include a leaderboard so students can compare scores.',
  },
];

interface FeatureInfo {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const features: FeatureInfo[] = [
  {
    title: '18+ Question Types',
    description: 'Multiple choice, true/false, matching, ordering, fill-in-the-blank, crossword, reading comprehension, image choice, audio/video questions, and more.',
    icon: <BookOpen className="h-5 w-5" />,
  },
  {
    title: 'Practice & Test Modes',
    description: 'Practice mode gives instant feedback with hints and explanations. Test mode simulates exam conditions with timers and end-of-quiz results.',
    icon: <Eye className="h-5 w-5" />,
  },
  {
    title: 'AI Quiz Generation',
    description: 'Use our prompt templates with ChatGPT, Gemini, or Claude to generate perfectly formatted quiz JSON in seconds.',
    icon: <Sparkles className="h-5 w-5" />,
  },
  {
    title: 'Timed Quizzes',
    description: 'Add countdown timers for test mode quizzes. Configure duration, warning thresholds, and auto-submit behavior.',
    icon: <Clock className="h-5 w-5" />,
  },
  {
    title: 'Shuffle & Randomize',
    description: 'Randomize question order and option order to prevent memorization and ensure fair assessments.',
    icon: <Shuffle className="h-5 w-5" />,
  },
  {
    title: 'Instant Sharing',
    description: 'Generate shareable links with leaderboards. No accounts needed — anyone with the link can practice immediately.',
    icon: <Share2 className="h-5 w-5" />,
  },
];

function HowToUseContent() {
  return (
    <>
      <SEO
        title="How to Use JsonQuizzz - Step by Step Guide"
        description="Learn how to create, load, and share interactive quizzes with JsonQuizzz. A complete step-by-step guide covering JSON format, quiz modes, sharing, and more."
        keywords="how to use JsonQuizzz, quiz tutorial, JSON quiz guide, create interactive quiz, quiz generator tutorial"
        canonicalUrl="/how-to-use"
      />
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Quiz
                </Link>
              </Button>
              <DarkModeToggle />
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">How to Use JsonQuizzz</h1>
                <p className="text-sm text-muted-foreground">
                  A complete guide to creating and sharing interactive quizzes
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">
          {/* Overview */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-6">
              <p className="text-base leading-relaxed text-foreground">
                <strong>JsonQuizzz</strong> turns JSON data into fully interactive quizzes — no signup, no setup, completely free.
                Whether you're a teacher creating practice tests, a student studying for exams, or a trainer building assessments,
                this guide walks you through every step from creating your first quiz to sharing it with others.
              </p>
            </CardContent>
          </Card>

          {/* Step-by-Step Guide */}
          <div>
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              Step-by-Step Guide
            </h2>
            <div className="space-y-6">
              {steps.map((step) => (
                <Card key={step.number} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold text-lg">
                        {step.number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {step.icon}
                          {step.title}
                        </CardTitle>
                        <CardDescription className="mt-1 text-sm">
                          {step.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 pl-[4.5rem]">
                    <ul className="space-y-2">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                    {step.tip && (
                      <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-accent/50 border border-accent">
                        <Lightbulb className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-foreground">
                          <strong>Tip:</strong> {step.tip}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Features Overview */}
          <div>
            <h2 className="text-xl font-semibold mb-6">Key Features</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((feature) => (
                <Card key={feature.title}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                        {feature.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-sm">{feature.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* JSON Structure Quick Reference */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick JSON Reference</CardTitle>
              <CardDescription>Minimal structure to get a quiz running</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
{`{
  "quizId": "my-first-quiz",
  "title": "My First Quiz",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple-choice",
      "title": "General Knowledge",
      "questions": [
        {
          "question": "What is the capital of France?",
          "options": ["London", "Berlin", "Paris", "Madrid"],
          "correctAnswer": "Paris",
          "explanation": "Paris is the capital of France.",
          "points": 1
        }
      ]
    }
  ]
}`}
              </pre>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline">quizId</Badge>
                <Badge variant="outline">title</Badge>
                <Badge variant="outline">mode</Badge>
                <Badge variant="outline">sections[]</Badge>
                <Badge variant="outline">type</Badge>
                <Badge variant="outline">questions[]</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Supported Question Types */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Supported Question Types</CardTitle>
              <CardDescription>Use any of these as the section "type" value</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {[
                  'multiple-choice', 'multiple-select', 'true-false', 'numeric',
                  'short-answer', 'fill-in-the-blank', 'word-bank', 'ordering',
                  'matching', 'error-identification', 'reading-comprehension',
                  'highlight-word', 'image-choice', 'media', 'crossword', 'multi-part',
                ].map((type) => (
                  <Badge key={type} variant="secondary" className="text-xs">
                    {type}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Ready to get started?</h3>
              <p className="text-muted-foreground mb-4">
                Create your first quiz or explore our prompt templates for AI-generated quizzes.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link to="/">Create a Quiz</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/prompt-templates">Prompt Templates</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/faq">FAQ</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export default function HowToUse() {
  return (
    <ThemeProvider>
      <HowToUseContent />
    </ThemeProvider>
  );
}
