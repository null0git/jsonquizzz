import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, BookOpen, FileJson, Play, Share2, BarChart3, Sparkles,
  CheckCircle2, Lightbulb, Clock, Shuffle, Eye, Wand2, GraduationCap,
  Settings2, Layers, Target, Brain, Globe, Copy, ArrowRight, ExternalLink,
  MessageSquare, Users, Palette, ZoomIn
} from 'lucide-react';
import { SEO } from '@/components/SEO';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/context/ThemeContext';
import { useState } from 'react';

// Screenshot imports
import promptBuilderOverview from '@/assets/prompt-builder-overview.png';
import promptBuilderConfig from '@/assets/prompt-builder-config.png';
import promptBuilderStyle from '@/assets/prompt-builder-style.png';
import promptBuilderSettings from '@/assets/prompt-builder-settings.png';
import promptBuilderAdvanced from '@/assets/prompt-builder-advanced.png';

interface Step {
  number: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
  tip?: string;
}

interface SubStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  instructions: string[];
  tip?: string;
  screenshot?: string;
  screenshotAlt?: string;
}

// ─── Main workflow steps ───
const overviewSteps: Step[] = [
  {
    number: 1,
    title: 'Generate a Prompt with the Prompt Builder',
    description: 'Use our interactive Prompt Builder to create a detailed AI prompt tailored to your subject, grade level, and question types — no JSON knowledge needed.',
    icon: <Wand2 className="h-6 w-6" />,
    details: [
      'Navigate to the Prompt Builder from the home page or Prompt Templates page.',
      'Configure your quiz settings: subject, topic, difficulty, question types, and more.',
      'The builder generates a perfectly formatted prompt you can paste into any AI tool.',
      'Supports 28+ subjects, 17+ languages, and Bloom\'s Taxonomy targeting.',
    ],
    tip: 'The Prompt Builder is the fastest way to create quizzes. See the detailed walkthrough below for every option.',
  },
  {
    number: 2,
    title: 'Generate JSON with an AI Tool',
    description: 'Copy the generated prompt and paste it into ChatGPT, Gemini, Claude, or any AI assistant to produce quiz JSON.',
    icon: <Sparkles className="h-6 w-6" />,
    details: [
      'Click the "Copy Prompt" button in the Prompt Builder to copy the full prompt to your clipboard.',
      'Open your preferred AI tool (ChatGPT, Google Gemini, Claude, NotebookLM, etc.).',
      'Paste the prompt and let the AI generate a complete quiz JSON.',
      'The AI output will follow the exact JsonQuizzz schema — ready to use.',
    ],
    tip: 'Google NotebookLM is especially powerful if you want to generate quizzes from your own lecture notes or study materials.',
  },
  {
    number: 3,
    title: 'Load the Quiz on JsonQuizzz',
    description: 'Paste the generated JSON into the editor on the home page or upload it as a .json file.',
    icon: <Play className="h-6 w-6" />,
    details: [
      'Go to the JsonQuizzz home page and choose the "Paste JSON" or "Upload File" tab.',
      'Paste the entire JSON output from the AI, or drag-and-drop the saved file.',
      'The real-time validator checks your JSON and shows clear error messages if anything is off.',
      'Click "Load Quiz" to launch the interactive quiz instantly.',
    ],
    tip: 'If you get a validation error, the most common issues are trailing commas, missing brackets, or an incorrect question type string.',
  },
  {
    number: 4,
    title: 'Take the Quiz & Review Results',
    description: 'Answer questions interactively, then review a detailed breakdown of your performance.',
    icon: <BarChart3 className="h-6 w-6" />,
    details: [
      'Practice mode: see hints before answering and explanations after each question.',
      'Test mode: answer all questions first, with optional timer, then see results at the end.',
      'Partial credit is awarded for multi-select, ordering, and fill-in-the-blank questions.',
      'After finishing, view your total score, per-question feedback, time spent, and export results as PDF.',
    ],
  },
  {
    number: 5,
    title: 'Share with Others',
    description: 'Generate a shareable practice link so anyone can take the same quiz — no signup required.',
    icon: <Share2 className="h-6 w-6" />,
    details: [
      'Click "Share" after loading a quiz to create a unique practice link.',
      'Share via direct link, QR code, or by downloading the JSON file.',
      'Shared quizzes expire automatically after 48 hours for security.',
      'A built-in leaderboard lets students compare their scores on shared quizzes.',
    ],
    tip: 'Perfect for teachers sharing practice tests or study groups collaborating on material.',
  },
];

// ─── Prompt Builder detailed walkthrough ───
const promptBuilderSteps: SubStep[] = [
  {
    title: 'Quick Presets (Optional)',
    description: 'Start fast by selecting a pre-configured preset that fills in most settings for you.',
    icon: <Target className="h-5 w-5" />,
    instructions: [
      'At the top of the Prompt Builder, you\'ll see Quick Preset buttons like "Quick MCQ", "Comprehensive Exam", "Language Practice", etc.',
      'Clicking a preset auto-fills the subject, question types, difficulty, and other settings to match common use cases.',
      'You can still customize any field after selecting a preset — it\'s just a starting point.',
      'If none of the presets match, skip this step and configure everything manually.',
    ],
    tip: '"Quick MCQ" is great for a simple multiple-choice quiz. "Comprehensive Exam" creates a full mixed-type assessment.',
    screenshot: promptBuilderOverview,
    screenshotAlt: 'Prompt Builder Quick Presets showing Quick Review, Deep Assessment, Vocabulary Builder, and more preset options',
  },
  {
    title: 'Basic Configuration',
    description: 'Set the subject, topic, grade level, and quiz mode — the essential settings for your quiz.',
    icon: <Settings2 className="h-5 w-5" />,
    instructions: [
      'Subject: Choose from 28+ subjects (Mathematics, Physics, History, etc.) or select "Custom Topic" to enter your own.',
      'Specific Topic: Enter the exact topic within the subject (e.g., "Quadratic Equations", "World War II Causes", "Cell Division").',
      'Grade Level: Select from Elementary through Professional/Certification to calibrate difficulty.',
      'Quiz Mode: Choose "Practice" (hints + explanations shown per question) or "Test" (results shown at the end, timer optional).',
      'Language: Select the language for quiz content — supports 17+ languages including English, Spanish, Arabic, Chinese, and more.',
    ],
    tip: 'Be as specific as possible with the topic. "Photosynthesis in C4 plants" produces better questions than just "Biology".',
    screenshot: promptBuilderConfig,
    screenshotAlt: 'Prompt Builder Basic Configuration showing Subject, Topic, Grade Level, Difficulty and Language fields filled in with Biology settings',
  },
  {
    title: 'Question Types & Counts',
    description: 'Choose which question formats to include and how many of each.',
    icon: <Layers className="h-5 w-5" />,
    instructions: [
      'Toggle on/off any of the 15 question types: Multiple Choice, True/False, Matching, Ordering, Fill-in-the-Blank, Crossword, and more.',
      'Use the count slider for each enabled type to set how many questions of that type to generate.',
      'Mix multiple types in a single quiz for comprehensive assessments (e.g., 5 MCQ + 3 True/False + 2 Matching).',
      'The total question count updates in real time as you adjust.',
    ],
    tip: 'Start with 2-3 question types. Too many different types in one quiz can overwhelm students.',
    screenshot: promptBuilderStyle,
    screenshotAlt: 'Prompt Builder Style tab showing Tone & Voice options like Academic, Conversational, Clinical, and Question Styles',
  },
  {
    title: 'Bloom\'s Taxonomy Targeting',
    description: 'Control the cognitive difficulty level of generated questions using Bloom\'s six levels.',
    icon: <Brain className="h-5 w-5" />,
    instructions: [
      'Remember: Questions that ask students to recall facts ("What is the capital of…").',
      'Understand: Questions that test comprehension ("Explain why…", "Describe the difference…").',
      'Apply: Questions requiring application of knowledge to new scenarios ("Calculate…", "Solve…").',
      'Analyze: Questions that ask students to break down information ("Compare and contrast…").',
      'Evaluate: Questions requiring judgment or justification ("Which approach is best and why…").',
      'Create: Questions asking students to produce something new ("Design a solution…").',
      'Select one or more levels. The AI prompt will instruct the model to target those cognitive levels.',
    ],
    tip: 'For introductory courses, focus on Remember + Understand. For advanced courses, target Analyze + Evaluate.',
    screenshot: promptBuilderSettings,
    screenshotAlt: 'Prompt Builder Settings tab showing Bloom\'s Taxonomy levels with Apply, Analyze, Evaluate and Create selected',
  },
  {
    title: 'Advanced Options',
    description: 'Fine-tune your quiz with timer settings, shuffle options, custom instructions, and distractor strategies.',
    icon: <Settings2 className="h-5 w-5" />,
    instructions: [
      'Timer: Enable a countdown timer (test mode only). Set duration in seconds and a warning threshold.',
      'Shuffle: Enable question shuffling and/or option shuffling to randomize the quiz each time.',
      'Source Context: Paste your own lecture notes, textbook excerpts, or study materials. The AI will generate questions based on this content.',
      'Custom Instructions: Add any special instructions for the AI (e.g., "Focus on clinical applications", "Include diagrams descriptions").',
      'Tone: Choose a tone for questions — academic, conversational, or formal.',
      'Distractor Strategy: Control how wrong answers are crafted — "common misconceptions" creates realistic wrong options that test true understanding.',
    ],
    tip: 'The Source Context field is incredibly powerful. Paste your lecture notes and the AI will generate questions directly from your material.',
    screenshot: promptBuilderAdvanced,
    screenshotAlt: 'Prompt Builder Advanced tab showing Explanation Preferences with Step-by-Step Reasoning and Accessibility options',
  },
  {
    title: 'Generate & Copy the Prompt',
    description: 'Review the generated prompt, copy it, and paste it into your favorite AI tool.',
    icon: <Copy className="h-5 w-5" />,
    instructions: [
      'As you configure settings, the prompt preview updates in real time on the right side (or below on mobile).',
      'Review the generated prompt to make sure it captures everything you want.',
      'Click the "Copy Prompt" button to copy the full text to your clipboard.',
      'Open ChatGPT, Gemini, Claude, or any AI tool and paste the prompt.',
      'The AI will return a complete JSON quiz following the exact JsonQuizzz format.',
      'Copy the JSON output and head back to the JsonQuizzz home page to load it.',
    ],
    tip: 'If the AI output has any issues, you can paste it into the JsonQuizzz editor — the validator will pinpoint exactly what needs fixing.',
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
    description: 'Use the Prompt Builder with ChatGPT, Gemini, or Claude to generate perfectly formatted quiz JSON in seconds.',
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

// Screenshot preview component with expand/collapse
function ScreenshotPreview({ src, alt }: { src: string; alt: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="group relative w-full rounded-lg border border-border overflow-hidden bg-muted/30 hover:border-primary/50 transition-colors cursor-pointer"
      >
        <img
          src={src}
          alt={alt}
          className={`w-full object-cover transition-all duration-300 ${expanded ? 'max-h-none' : 'max-h-48'}`}
          loading="lazy"
        />
        {!expanded && (
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background/90 to-transparent flex items-end justify-center pb-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-primary bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-border">
              <ZoomIn className="h-3 w-3" />
              Click to expand screenshot
            </span>
          </div>
        )}
        {expanded && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-center pb-2">
            <span className="text-xs font-medium text-muted-foreground bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-border">
              Click to collapse
            </span>
          </div>
        )}
      </button>
    </div>
  );
}

function HowToUseContent() {
  return (
    <>
      <SEO
        title="How to Use JsonQuizzz - Step by Step Guide"
        description="Learn how to create interactive quizzes using the Prompt Builder. A complete step-by-step guide covering AI prompt generation, JSON format, quiz modes, sharing, and more."
        keywords="how to use JsonQuizzz, prompt builder guide, quiz tutorial, JSON quiz guide, create interactive quiz, AI quiz generator tutorial"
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
                  A complete guide — from Prompt Builder to sharing your quiz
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
                The easiest way to create a quiz is with the <strong>Prompt Builder</strong>: configure your settings, generate an AI prompt,
                paste it into ChatGPT / Gemini / Claude, and load the resulting JSON. This guide walks you through every step in detail.
              </p>
              <div className="mt-4">
                <Button asChild>
                  <Link to="/prompt-builder">
                    <Wand2 className="h-4 w-4 mr-2" />
                    Open Prompt Builder
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* ─── Overview Workflow ─── */}
          <div>
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              The 5-Step Workflow
            </h2>
            <div className="space-y-6">
              {overviewSteps.map((step) => (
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

          <Separator />

          {/* ─── Prompt Builder Deep Dive ─── */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Wand2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Prompt Builder — Detailed Walkthrough</h2>
                <p className="text-sm text-muted-foreground">
                  Every section of the Prompt Builder explained step by step
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              The Prompt Builder is the heart of JsonQuizzz. It lets you configure every aspect of your quiz and generates
              a detailed AI prompt that produces perfectly formatted JSON. Here's what each section does:
            </p>

            <div className="space-y-6">
              {promptBuilderSteps.map((step, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-secondary text-secondary-foreground font-semibold text-sm">
                        {String.fromCharCode(65 + index)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base flex items-center gap-2">
                          {step.icon}
                          {step.title}
                        </CardTitle>
                        <CardDescription className="mt-1 text-sm">
                          {step.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 pl-[3.5rem]">
                    {step.screenshot && (
                      <ScreenshotPreview src={step.screenshot} alt={step.screenshotAlt || step.title} />
                    )}
                    <ul className="space-y-2">
                      {step.instructions.map((instruction, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <ArrowRight className="h-3.5 w-3.5 text-primary mt-1 flex-shrink-0" />
                          <span>{instruction}</span>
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

            {/* CTA to open Prompt Builder */}
            <div className="mt-6 text-center">
              <Button size="lg" asChild>
                <Link to="/prompt-builder">
                  <Wand2 className="h-5 w-5 mr-2" />
                  Open the Prompt Builder
                  <ExternalLink className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>

          <Separator />

          {/* ─── Using AI Tools ─── */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Which AI Tool Should I Use?
              </CardTitle>
              <CardDescription>Any AI assistant works. Here are the recommended options.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border bg-card">
                  <h4 className="font-medium text-sm mb-1">ChatGPT (GPT-4 / GPT-4o)</h4>
                  <p className="text-xs text-muted-foreground">Best all-rounder. Excellent at following the JSON schema precisely. Works with both free and paid tiers.</p>
                </div>
                <div className="p-4 rounded-lg border bg-card">
                  <h4 className="font-medium text-sm mb-1">Google Gemini</h4>
                  <p className="text-xs text-muted-foreground">Great for long-context prompts. Handles large source material well. Free tier available.</p>
                </div>
                <div className="p-4 rounded-lg border bg-card">
                  <h4 className="font-medium text-sm mb-1">Claude (Anthropic)</h4>
                  <p className="text-xs text-muted-foreground">Excellent at nuanced, well-explained questions. Great for complex subjects and detailed explanations.</p>
                </div>
                <div className="p-4 rounded-lg border bg-card">
                  <h4 className="font-medium text-sm mb-1">Google NotebookLM</h4>
                  <p className="text-xs text-muted-foreground">Best for generating quizzes from your own documents — upload PDFs, notes, or slides and generate questions from them.</p>
                </div>
              </div>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/50 border border-accent">
                <Lightbulb className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-foreground">
                  <strong>Pro tip:</strong> If the AI returns JSON inside a code block (```json ... ```), just copy the content between the backticks. The JsonQuizzz validator handles both raw JSON and code-fenced JSON.
                </p>
              </div>
            </CardContent>
          </Card>

          <Separator />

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
              <CardDescription>Minimal structure to get a quiz running (the Prompt Builder generates this for you)</CardDescription>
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
              <h3 className="text-xl font-semibold mb-2">Ready to create your first quiz?</h3>
              <p className="text-muted-foreground mb-4">
                Open the Prompt Builder, generate an AI prompt, and have a working quiz in under 2 minutes.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link to="/prompt-builder">
                    <Wand2 className="h-4 w-4 mr-2" />
                    Open Prompt Builder
                  </Link>
                </Button>
                <Button variant="outline" asChild>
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
