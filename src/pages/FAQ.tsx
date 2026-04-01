import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { ArrowLeft, HelpCircle, BookOpen, Code, Zap, Share2, Shield } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/context/ThemeContext';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  faqs: FAQItem[];
}

const faqCategories: FAQCategory[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: <Zap className="h-5 w-5" />,
    faqs: [
      {
        question: 'What is JsonQuizzz?',
        answer: 'JsonQuizzz is a free, open-source platform that transforms JSON data into interactive quizzes. Simply paste your quiz JSON, and the platform renders it as a fully functional quiz with instant feedback, hints, and explanations.'
      },
      {
        question: 'Do I need to create an account?',
        answer: 'No! JsonQuizzz requires no signup or login. Simply paste your JSON and start practicing immediately. You can also share quizzes via direct links without any account.'
      },
      {
        question: 'How do I create a quiz?',
        answer: 'You can create quizzes by writing JSON following our schema, or use AI tools like ChatGPT or Gemini with our prompt templates. Visit the Prompt Templates page to get started with AI-generated quizzes.'
      },
      {
        question: 'Is JsonQuizzz free to use?',
        answer: 'Yes, JsonQuizzz is completely free to use. There are no premium features, subscriptions, or hidden costs. All question types and features are available to everyone.'
      }
    ]
  },
  {
    id: 'question-types',
    title: 'Question Types',
    icon: <BookOpen className="h-5 w-5" />,
    faqs: [
      {
        question: 'What question types are supported?',
        answer: 'JsonQuizzz supports 18+ question types including: Multiple Choice (single & multiple select), True/False, Numeric, Short Answer, Fill-in-the-Blank, Word Bank, Drag-and-Drop Ordering, Matching, Error Identification, Reading Comprehension, Highlight Word, Image Choice, Audio/Video/Picture-based questions, Crossword Puzzles, and Multi-Part questions.'
      },
      {
        question: 'Can I mix different question types in one quiz?',
        answer: 'Absolutely! You can create sections with different question types in a single quiz. Each section has its own type, title, and set of questions. This allows for comprehensive assessments covering various skills.'
      },
      {
        question: 'How do crossword puzzles work?',
        answer: 'Crossword puzzles feature an interactive grid where users type answers. Clues are displayed for "across" and "down" directions. Partial credit is awarded based on the number of correct letters.'
      },
      {
        question: 'What are multi-part questions?',
        answer: 'Multi-part questions contain nested sub-questions that are related to a common prompt or scenario. They\'re great for complex problem-solving tasks where multiple answers are needed.'
      }
    ]
  },
  {
    id: 'json-format',
    title: 'JSON Format',
    icon: <Code className="h-5 w-5" />,
    faqs: [
      {
        question: 'What is the basic JSON structure?',
        answer: 'A quiz JSON must include: quizId (unique identifier), title, mode ("practice" or "test"), and sections array. Each section needs a type (question type), title, and questions array. See our sample templates for complete examples.'
      },
      {
        question: 'How do I add hints and explanations?',
        answer: 'Each question can have optional "hint" and "explanation" fields. Hints appear before answering (if enabled), and explanations show after the answer is submitted.'
      },
      {
        question: 'What is optionFeedback?',
        answer: 'optionFeedback is an optional object that provides specific feedback for wrong answers. The keys are the wrong option values, and the values explain why they\'re incorrect. This helps learners understand their mistakes.'
      },
      {
        question: 'How do I set up a timed quiz?',
        answer: 'Add a "timer" object to your quiz with: enabled (true/false), duration (seconds), warningAt (seconds remaining for warning), and autoSubmit (whether to auto-submit when time runs out). Timers only work in "test" mode.'
      },
      {
        question: 'Can I customize the theme?',
        answer: 'Yes! Add a "theme" object with darkMode (boolean), primaryColor (hex code like "#6366f1"), and font (font family name). The quiz will automatically apply your custom styling.'
      }
    ]
  },
  {
    id: 'sharing',
    title: 'Sharing & Collaboration',
    icon: <Share2 className="h-5 w-5" />,
    faqs: [
      {
        question: 'How do I share a quiz?',
        answer: 'After loading a quiz, click the "Share" button to get a direct practice link. You can also generate a QR code or export the quiz JSON file. Anyone with the link can practice the quiz immediately.'
      },
      {
        question: 'Can others edit my shared quiz?',
        answer: 'No, shared quiz links are for practice only. Recipients can take the quiz but cannot modify it. If they want to edit, they need to export the JSON and create their own version.'
      },
      {
        question: 'What sharing options are available?',
        answer: 'You can copy the direct practice link, generate a QR code for easy mobile access, or download the quiz as a JSON file. Share settings like shuffleQuestions and shuffleOptions can be configured per quiz.'
      }
    ]
  },
  {
    id: 'features',
    title: 'Features & Settings',
    icon: <HelpCircle className="h-5 w-5" />,
    faqs: [
      {
        question: 'What is practice vs test mode?',
        answer: 'Practice mode shows hints before answering and explanations after each question. Test mode hides hints, can include timers, and shows results only at the end. Test mode also allows skipping and reviewing questions.'
      },
      {
        question: 'How does partial credit work?',
        answer: 'For multi-select questions, ordering, and fill-in-the-blank, partial credit awards points proportionally based on correct answers. For example, selecting 2 of 3 correct options earns 2/3 of the points.'
      },
      {
        question: 'Can I skip questions and come back later?',
        answer: 'Yes, in test mode you can skip questions using the "Skip" button. Before final submission, you\'ll see a review screen showing all answered, skipped, and unanswered questions.'
      },
      {
        question: 'What analytics are tracked?',
        answer: 'JsonQuizzz tracks completion rates, average scores, time spent per question, total quiz time, correct/incorrect counts, and points earned. All analytics are displayed in the results screen.'
      }
    ]
  },
  {
    id: 'privacy',
    title: 'Privacy & Data',
    icon: <Shield className="h-5 w-5" />,
    faqs: [
      {
        question: 'Is my data stored anywhere?',
        answer: 'No, JsonQuizzz operates entirely in your browser. Quiz data is processed locally and not stored on any server. When you close the tab, your session data is cleared.'
      },
      {
        question: 'Are shared quiz links permanent?',
        answer: 'Shared links encode the quiz data in the URL itself. They work as long as the URL is intact. For very large quizzes, consider sharing the JSON file directly instead.'
      },
      {
        question: 'Can I use JsonQuizzz for educational institutions?',
        answer: 'Yes! JsonQuizzz is perfect for teachers, trainers, and educational institutions. It\'s free, requires no accounts, and works on any device with a browser. You can generate quizzes with AI and share them instantly.'
      }
    ]
  }
];

function FAQContent() {
  return (
    <>
      <SEO 
        title="FAQ - Frequently Asked Questions"
        description="Get answers to common questions about JsonQuizzz. Learn about supported question types, JSON format, sharing features, and how to create interactive quizzes."
        keywords="JsonQuizzz FAQ, quiz generator help, JSON quiz format, interactive quiz help, educational quiz platform"
        canonicalUrl="/faq"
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
                <HelpCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Frequently Asked Questions</h1>
                <p className="text-sm text-muted-foreground">
                  Everything you need to know about JsonQuizzz
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Content */}
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Navigation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {faqCategories.map((category) => (
                  <Button
                    key={category.id}
                    variant="outline"
                    size="sm"
                    asChild
                  >
                    <a href={`#${category.id}`} className="flex items-center gap-2">
                      {category.icon}
                      {category.title}
                    </a>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* FAQ Categories */}
          {faqCategories.map((category) => (
            <Card key={category.id} id={category.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    {category.icon}
                  </div>
                  {category.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {category.faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`${category.id}-${index}`}>
                      <AccordionTrigger className="text-left">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}

          {/* Contact Section */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
              <p className="text-muted-foreground mb-4">
                Check out our prompt templates, start creating your first quiz, or reach out to us directly!
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild>
                  <Link to="/prompt-templates">
                    View Prompt Templates
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/">
                    Create a Quiz
                  </Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Or contact us at{' '}
                <a href="mailto:jsonquizzz@gmail.com" className="text-primary hover:underline font-medium">
                  jsonquizzz@gmail.com
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export function FAQ() {
  return (
    <ThemeProvider>
      <FAQContent />
    </ThemeProvider>
  );
}

export default FAQ;
