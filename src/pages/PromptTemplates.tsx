import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipTrigger 
} from '@/components/ui/tooltip';
import { 
  Copy, 
  CheckCircle2, 
  Lightbulb, 
  BookOpen,
  ArrowLeft,
  Sparkles,
  HelpCircle,
  Grid3X3,
  ListChecks,
  ToggleLeft,
  Hash,
  Type,
  Puzzle,
  ArrowUpDown,
  Link2,
  AlertTriangle,
  FileText,
  Highlighter,
  Image,
  Music,
  Video,
  Layers,
  Wand2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/context/ThemeContext';

interface PromptTemplate {
  id: string;
  type: string;
  title: string;
  description: string;
  recommendedTool: string;
  icon: React.ReactNode;
  template: string;
  example?: string;
}

const basicTemplates: PromptTemplate[] = [
  {
    id: 'mcq',
    type: 'multiple_choice_single',
    title: 'Multiple Choice (Single Answer)',
    description: 'Questions with 4 options where only one answer is correct.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Grid3X3 className="h-5 w-5" />,
    template: `Generate a JSON quiz with multiple choice questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- Each question must have exactly 4 options
- Include optionFeedback explaining why wrong answers are incorrect
- Include clear explanations for each correct answer
- Include optional hints

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Section Title",
      "questions": [
        {
          "id": "mcq1",
          "question": "Question text?",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Correct option text",
          "optionFeedback": {
            "Wrong option 1": "Why this is wrong",
            "Wrong option 2": "Why this is wrong"
          },
          "hint": "Optional hint",
          "explanation": "Why the correct answer is right",
          "points": 10
        }
      ]
    }
  ]
}`,
    example: `{
  "quizId": "biology-cells-101",
  "title": "Cell Biology Basics",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Cell Structure",
      "questions": [
        {
          "id": "mcq1",
          "question": "What is the powerhouse of the cell?",
          "options": ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
          "correctAnswer": "Mitochondria",
          "optionFeedback": {
            "Nucleus": "The nucleus is the control center, not the powerhouse",
            "Ribosome": "Ribosomes are for protein synthesis",
            "Golgi Apparatus": "The Golgi packages and distributes proteins"
          },
          "hint": "Think about where ATP is produced",
          "explanation": "Mitochondria produce ATP through cellular respiration.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'mcq-multiple',
    type: 'multiple_choice_multiple',
    title: 'Multiple Select',
    description: 'Questions where multiple options can be correct.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <ListChecks className="h-5 w-5" />,
    template: `Generate a JSON quiz with multiple select questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- Use "correctAnswers" (array) instead of "correctAnswer"
- Include optionFeedback for wrong options
- Partial credit is awarded for correct selections

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_multiple",
      "title": "Section Title",
      "questions": [
        {
          "id": "ms1",
          "question": "Select all that apply:",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswers": ["Option A", "Option C"],
          "optionFeedback": {
            "Option B": "Why this is incorrect",
            "Option D": "Why this is incorrect"
          },
          "hint": "There may be more than one correct answer",
          "explanation": "Options A and C are correct because...",
          "points": 10
        }
      ]
    }
  ]
}`,
    example: `{
  "quizId": "grammar-verbs",
  "title": "Identify the Verbs",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_multiple",
      "title": "Verb Identification",
      "questions": [
        {
          "id": "ms1",
          "question": "Select all the verbs:",
          "options": ["run", "quickly", "jump", "beautiful"],
          "correctAnswers": ["run", "jump"],
          "optionFeedback": {
            "quickly": "This is an adverb, not a verb",
            "beautiful": "This is an adjective, not a verb"
          },
          "explanation": "Run and jump are action verbs.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'tf',
    type: 'true_false',
    title: 'True/False',
    description: 'Simple true or false statements for quick knowledge checks.',
    recommendedTool: 'ChatGPT, NotebookLM',
    icon: <ToggleLeft className="h-5 w-5" />,
    template: `Generate a JSON quiz with true/false questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswer must be a boolean (true or false)
- Include clear explanations for each answer

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "true_false",
      "title": "Section Title",
      "questions": [
        {
          "id": "tf1",
          "question": "Statement to evaluate as true or false",
          "correctAnswer": true,
          "hint": "Optional hint",
          "explanation": "Why this statement is true/false",
          "points": 5
        }
      ]
    }
  ]
}`
  },
  {
    id: 'numeric',
    type: 'numeric',
    title: 'Numeric',
    description: 'Questions requiring numerical answers with optional tolerance.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Hash className="h-5 w-5" />,
    template: `Generate a JSON quiz with numeric questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswer must be a number
- Include tolerance for acceptable range (e.g., tolerance: 0.5 means ±0.5)
- Include calculation steps in explanation

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "numeric",
      "title": "Section Title",
      "questions": [
        {
          "id": "num1",
          "question": "What is the calculation result?",
          "correctAnswer": 42,
          "tolerance": 0.5,
          "hint": "Optional hint for calculation",
          "explanation": "Step by step solution",
          "points": 15
        }
      ]
    }
  ]
}`
  },
  {
    id: 'short',
    type: 'short_answer',
    title: 'Short Answer',
    description: 'Questions with multiple acceptable text answers.',
    recommendedTool: 'ChatGPT, NotebookLM',
    icon: <Type className="h-5 w-5" />,
    template: `Generate a JSON quiz with short answer questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswers must be an array of acceptable answers
- caseSensitive should be false (unless case matters)

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "short_answer",
      "title": "Section Title",
      "questions": [
        {
          "id": "sa1",
          "question": "What is the answer?",
          "correctAnswers": ["answer1", "answer 1", "Answer One"],
          "caseSensitive": false,
          "hint": "Optional hint",
          "explanation": "Detailed explanation",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'matching',
    type: 'matching',
    title: 'Matching',
    description: 'Match left items to right items using dropdowns.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Link2 className="h-5 w-5" />,
    template: `Generate a JSON quiz with matching questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Pairs per Question**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- pairs must be an object mapping left items to right items
- Include at least 3 pairs per question

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "matching",
      "title": "Section Title",
      "questions": [
        {
          "id": "match1",
          "question": "Match the items correctly:",
          "pairs": {
            "Left Item 1": "Right Item 1",
            "Left Item 2": "Right Item 2",
            "Left Item 3": "Right Item 3"
          },
          "hint": "Optional hint",
          "explanation": "Explanation of the correct matches",
          "points": 20
        }
      ]
    }
  ]
}`,
    example: `{
  "quizId": "geography-capitals",
  "title": "World Capitals",
  "mode": "practice",
  "sections": [
    {
      "type": "matching",
      "title": "Match Countries to Capitals",
      "questions": [
        {
          "id": "match1",
          "question": "Match each country with its capital city:",
          "pairs": {
            "France": "Paris",
            "Japan": "Tokyo",
            "Brazil": "Brasília",
            "Australia": "Canberra"
          },
          "hint": "Think about famous cities in each country",
          "explanation": "Paris is France's capital, Tokyo is Japan's capital.",
          "points": 20
        }
      ]
    }
  ]
}`
  }
];

const advancedTemplates: PromptTemplate[] = [
  {
    id: 'fib',
    type: 'fill_in_blank',
    title: 'Fill-in-the-Blank',
    description: 'Questions with one or more blanks to fill using dropdowns.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Puzzle className="h-5 w-5" />,
    template: `Generate a JSON quiz with fill-in-the-blank questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Use _____ (underscores) to mark blanks in the question
- Each blank has options and a correctAnswer
- Partial credit is awarded for multiple blanks

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "fill_in_blank",
      "title": "Section Title",
      "questions": [
        {
          "id": "fib1",
          "question": "She _____ to school and _____ her homework.",
          "blanks": [
            { "options": ["go", "goes", "going"], "correctAnswer": "goes" },
            { "options": ["finish", "finishes", "finished"], "correctAnswer": "finishes" }
          ],
          "hint": "Present simple tense, third person singular",
          "explanation": "Both verbs must agree with third person singular",
          "points": 10
        }
      ]
    }
  ]
}`,
    example: `{
  "quizId": "grammar-tenses",
  "title": "Present Simple Practice",
  "mode": "practice",
  "sections": [
    {
      "type": "fill_in_blank",
      "title": "Fill in the Blanks",
      "questions": [
        {
          "id": "fib1",
          "question": "She _____ to school and _____ her homework.",
          "blanks": [
            { "options": ["go", "goes", "going"], "correctAnswer": "goes" },
            { "options": ["finish", "finishes", "finished"], "correctAnswer": "finishes" }
          ],
          "hint": "Present simple tense",
          "explanation": "Third person singular uses 'goes' and 'finishes'.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'wordbank',
    type: 'word_bank',
    title: 'Word Bank',
    description: 'Drag words from a bank to fill blanks in sentences.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Puzzle className="h-5 w-5" />,
    template: `Generate a JSON quiz with word bank questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Use _____ to mark blanks
- wordBank contains all available words (including distractors)
- Each blank has a correctAnswer

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "word_bank",
      "title": "Section Title",
      "questions": [
        {
          "id": "wb1",
          "question": "The _____ jumped over the lazy _____.",
          "blanks": [
            { "correctAnswer": "fox" },
            { "correctAnswer": "dog" }
          ],
          "wordBank": ["fox", "dog", "cat", "mouse", "bird"],
          "hint": "Think of a famous pangram",
          "explanation": "The quick brown fox jumped over the lazy dog.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'ordering',
    type: 'ordering',
    title: 'Drag-and-Drop Ordering',
    description: 'Arrange items in the correct order by dragging.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <ArrowUpDown className="h-5 w-5" />,
    template: `Generate a JSON quiz with ordering questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- items: shuffled list of items to order
- correctOrder: the correct sequence
- Partial credit is awarded based on correct positions

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "ordering",
      "title": "Section Title",
      "questions": [
        {
          "id": "order1",
          "question": "Arrange the words to form a correct sentence:",
          "items": ["school", "She", "goes", "to", "every day"],
          "correctOrder": ["She", "goes", "to", "school", "every day"],
          "hint": "Start with the subject",
          "explanation": "Correct English sentence structure: Subject + Verb + Object",
          "points": 10
        }
      ]
    }
  ]
}`,
    example: `{
  "quizId": "history-timeline",
  "title": "Historical Events Timeline",
  "mode": "practice",
  "sections": [
    {
      "type": "ordering",
      "title": "Order the Events",
      "questions": [
        {
          "id": "order1",
          "question": "Arrange these events chronologically:",
          "items": ["World War II", "World War I", "French Revolution", "Renaissance"],
          "correctOrder": ["Renaissance", "French Revolution", "World War I", "World War II"],
          "hint": "Think about centuries",
          "explanation": "Renaissance (14th-17th c), French Revolution (1789), WWI (1914), WWII (1939)",
          "points": 15
        }
      ]
    }
  ]
}`
  },
  {
    id: 'error',
    type: 'error_identification',
    title: 'Error Identification',
    description: 'Find and correct errors in sentences.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <AlertTriangle className="h-5 w-5" />,
    template: `Generate a JSON quiz with error identification questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- sentence: the sentence containing an error
- errorWord: the incorrect word
- correction: the correct replacement

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "error_identification",
      "title": "Section Title",
      "questions": [
        {
          "id": "ei1",
          "question": "Find and correct the error in this sentence:",
          "sentence": "She go to school every day.",
          "errorWord": "go",
          "correction": "goes",
          "hint": "Check subject-verb agreement",
          "explanation": "Third person singular requires 'goes'",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'reading',
    type: 'reading_comprehension',
    title: 'Reading Comprehension',
    description: 'Passage-based questions with nested sub-questions.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    icon: <FileText className="h-5 w-5" />,
    template: `Generate a JSON quiz with reading comprehension questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Passage Length**: [short/medium/long]
**Number of Sub-Questions**: [INSERT NUMBER]

Requirements:
- passage: the reading text
- subQuestions: array of questions about the passage
- Each sub-question can be multiple choice

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "reading_comprehension",
      "title": "Section Title",
      "questions": [
        {
          "id": "rc1",
          "question": "Read the passage and answer the questions",
          "passage": "Marie Curie was a physicist and chemist...",
          "subQuestions": [
            {
              "id": "rc1-q1",
              "question": "What field did Marie Curie research?",
              "options": ["Biology", "Radioactivity", "Astronomy", "Mathematics"],
              "correctAnswer": "Radioactivity",
              "explanation": "The passage states she researched radioactivity",
              "points": 5
            }
          ],
          "explanation": "Marie Curie was a groundbreaking scientist",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'highlight',
    type: 'highlight_word',
    title: 'Highlight Words',
    description: 'Select specific words from a sentence.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Highlighter className="h-5 w-5" />,
    template: `Generate a JSON quiz with highlight word questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- sentence: the full sentence
- words: array of individual words
- correctWords: words that should be selected

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "highlight_word",
      "title": "Section Title",
      "questions": [
        {
          "id": "hw1",
          "question": "Select all the nouns in this sentence:",
          "sentence": "The quick brown fox jumps over the lazy dog",
          "words": ["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"],
          "correctWords": ["fox", "dog"],
          "explanation": "Fox and dog are the nouns in this sentence",
          "points": 10
        }
      ]
    }
  ]
  }`
  },
  {
    id: 'graph_math',
    type: 'graph_question',
    title: 'Graph & Advanced Math (Trigonometry, Derivatives, Limits)',
    description: 'Interactive graph-based questions with locally rendered plots. Combines the math/LaTeX renderer with the graph_question type for trigonometry, derivatives, integrals, limits, and matrices.',
    recommendedTool: 'ChatGPT, Gemini, Claude',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a JSON quiz with INTERACTIVE GRAPH questions and ADVANCED MATH for the JsonQuizzz platform.

**Topic**: [INSERT TOPIC: e.g., trigonometry / derivatives / limits / integrals / matrices]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

CRITICAL FORMATTING RULES:

1. MATH RENDERING (KaTeX / LaTeX):
   - Wrap ALL math in LaTeX delimiters.
   - Inline math: $...$ (e.g., "Find $\\\\lim_{x \\\\to 0} \\\\frac{\\\\sin x}{x}$")
   - Block math: $$...$$
   - Use standard LaTeX commands: \\\\frac{a}{b}, \\\\sqrt{x}, \\\\sum, \\\\int, \\\\lim, \\\\sin, \\\\cos, \\\\tan, \\\\alpha, \\\\beta, \\\\pi, \\\\infty, \\\\neq, \\\\approx, \\\\le, \\\\ge.
   - Matrices: $$\\\\begin{bmatrix} a & b \\\\\\\\ c & d \\\\end{bmatrix}$$

2. GRAPH FUNCTIONS (function-plot syntax — NOT LaTeX):
   - The "graph.functions" array uses PLAIN math expressions, NOT LaTeX.
   - Use: x^2, 2*x + 1, sin(x), cos(x), tan(x), exp(x), log(x), sqrt(x), abs(x), 1/x.
   - Use * for multiplication. Examples: "2*x", "x^3 - 3*x", "sin(x)", "cos(2*x) + 1".
   - Provide xMin/xMax/yMin/yMax appropriate for the function (e.g., trig: x in [-2*pi, 2*pi]).

3. STRUCTURE:
   - Each question shows the graph above the answer options.
   - Provide 4 options, one correctAnswer that matches an option exactly.
   - Include hint, explanation, and optionFeedback for wrong options.

Output Format:
{
  "quizId": "unique-id",
  "title": "Advanced Math with Graphs",
  "mode": "practice",
  "sections": [
    {
      "type": "graph_question",
      "title": "Trigonometry & Calculus",
      "questions": [
        {
          "id": "g1",
          "question": "Which function is plotted in red? Evaluate $\\\\lim_{x \\\\to 0} \\\\frac{\\\\sin x}{x}$.",
          "hint": "Recall the standard trig limit.",
          "graph": {
            "functions": ["sin(x)/x"],
            "xMin": -10,
            "xMax": 10,
            "yMin": -0.5,
            "yMax": 1.2,
            "showGrid": true,
            "showAxes": true
          },
          "options": ["0", "1", "$\\\\infty$", "Undefined"],
          "correctAnswer": "1",
          "optionFeedback": {
            "0": "The function approaches 1, not 0, as x approaches 0.",
            "$\\\\infty$": "The limit is finite.",
            "Undefined": "Although sin(x)/x is undefined AT x=0, the limit exists."
          },
          "explanation": "$\\\\lim_{x \\\\to 0} \\\\frac{\\\\sin x}{x} = 1$ — a fundamental limit used in calculus.",
          "points": 10
        },
        {
          "id": "g2",
          "question": "The red curve shows $f(x) = x^2$. What is $f'(x)$?",
          "graph": {
            "functions": ["x^2", "2*x"],
            "xMin": -5, "xMax": 5, "yMin": -10, "yMax": 25,
            "showGrid": true, "showAxes": true
          },
          "options": ["$2x$", "$x$", "$x^2$", "$2x^2$"],
          "correctAnswer": "$2x$",
          "explanation": "By the power rule, $\\\\frac{d}{dx}(x^2) = 2x$.",
          "points": 10
        }
      ]
    }
  ]
}

ADVANCED TOPICS YOU CAN COVER:
- Trigonometry: sin, cos, tan, periods, amplitudes, phase shifts.
- Derivatives: power rule, chain rule, product rule, slope at a point.
- Integrals: definite/indefinite, area under a curve.
- Limits: $\\\\lim_{x \\\\to a} f(x)$, infinity behavior, indeterminate forms.
- Matrices: $$\\\\begin{bmatrix} \\\\end{bmatrix}$$ for matrix algebra.
- Series & summations: $\\\\sum_{n=1}^{\\\\infty}$.

Generate ONLY valid JSON, no markdown fences.`
  }
];

const mediaTemplates: PromptTemplate[] = [
  {
    id: 'image-choice',
    type: 'multiple_choice_image',
    title: 'Image Choice',
    description: 'Select the correct answer from image options.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Image className="h-5 w-5" />,
    template: `Generate a JSON quiz with image-based multiple choice questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Each option has an id, imageUrl, and altText
- correctAnswer references the option id (A, B, C, D)
- Include optionFeedback for wrong answers

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "multiple_choice_image",
      "title": "Section Title",
      "questions": [
        {
          "id": "img1",
          "question": "Which image shows a mammal?",
          "options": [
            { "id": "A", "imageUrl": "https://example.com/cat.jpg", "altText": "A cat" },
            { "id": "B", "imageUrl": "https://example.com/fish.jpg", "altText": "A fish" },
            { "id": "C", "imageUrl": "https://example.com/snake.jpg", "altText": "A snake" },
            { "id": "D", "imageUrl": "https://example.com/bird.jpg", "altText": "A bird" }
          ],
          "correctAnswer": "A",
          "optionFeedback": {
            "B": "Fish are not mammals, they are aquatic vertebrates",
            "C": "Snakes are reptiles, not mammals",
            "D": "Birds are avians, not mammals"
          },
          "hint": "Mammals are warm-blooded and nurse their young",
          "explanation": "Cats are mammals because they are warm-blooded, have fur, and nurse their young.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'audio',
    type: 'audio',
    title: 'Audio/Listening',
    description: 'Questions based on audio content.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Music className="h-5 w-5" />,
    template: `Generate a JSON quiz with audio-based questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- audioUrl: link to the audio file
- Question about what was heard
- Regular multiple choice options

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "audio",
      "title": "Listening Section",
      "questions": [
        {
          "id": "audio1",
          "question": "Listen to the audio and answer: What instrument is playing?",
          "audioUrl": "https://example.com/audio.mp3",
          "options": ["Piano", "Guitar", "Violin", "Drums"],
          "correctAnswer": "Piano",
          "hint": "Focus on the sound quality and pitch",
          "explanation": "The audio features a piano playing a classical piece.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'video',
    type: 'video',
    title: 'Video Questions',
    description: 'Questions based on video content.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Video className="h-5 w-5" />,
    template: `Generate a JSON quiz with video-based questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- videoUrl: link to the video (YouTube, Vimeo, or direct link)
- Question about the video content
- Multiple choice options

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "video",
      "title": "Video Section",
      "questions": [
        {
          "id": "video1",
          "question": "Watch the video and answer: What process is being demonstrated?",
          "videoUrl": "https://example.com/video.mp4",
          "options": ["Photosynthesis", "Respiration", "Digestion", "Circulation"],
          "correctAnswer": "Photosynthesis",
          "hint": "Pay attention to what the plant is doing",
          "explanation": "The video shows how plants convert sunlight to energy.",
          "points": 15
        }
      ]
    }
  ]
}`
  },
  {
    id: 'picture',
    type: 'picture',
    title: 'Picture-Based',
    description: 'Questions with an image prompt.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Image className="h-5 w-5" />,
    template: `Generate a JSON quiz with picture-based questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Number of Questions**: [INSERT NUMBER]

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "picture",
      "title": "Picture Section",
      "questions": [
        {
          "id": "pic1",
          "question": "What does this image represent?",
          "imageUrl": "https://example.com/image.jpg",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A",
          "explanation": "Explanation of what the image shows",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'crossword',
    type: 'crossword',
    title: 'Crossword Puzzle',
    description: 'Interactive crossword grid with clues.',
    recommendedTool: 'ChatGPT (GPT-4)',
    icon: <Grid3X3 className="h-5 w-5" />,
    template: `Generate a JSON quiz with a crossword puzzle for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Grid Size**: [5-15]
**Number of Words**: [INSERT NUMBER]

Requirements:
- gridSize: size of the square grid
- clues: array of word clues with positions
- Each clue has id, clue text, answer, direction (across/down), startRow, startCol

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "crossword",
      "title": "Crossword Puzzle",
      "questions": [
        {
          "id": "cw1",
          "question": "Complete the crossword puzzle",
          "gridSize": 10,
          "clues": [
            { "id": "1", "clue": "Capital of France", "answer": "PARIS", "direction": "across", "startRow": 0, "startCol": 0 },
            { "id": "2", "clue": "Largest planet", "answer": "JUPITER", "direction": "down", "startRow": 0, "startCol": 0 }
          ],
          "explanation": "Crossword about geography and science",
          "points": 25
        }
      ]
    }
  ]
}`
  },
  {
    id: 'multipart',
    type: 'multi_part',
    title: 'Multi-Part Questions',
    description: 'Complex questions with nested sub-questions.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    icon: <Layers className="h-5 w-5" />,
    template: `Generate a JSON quiz with multi-part questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Number of Sub-Questions per Question**: [INSERT NUMBER]

Requirements:
- Each question has nested subQuestions
- Sub-questions can be different types
- Total points are sum of sub-question points

Output Format:
{
  "quizId": "unique-id",
  "title": "Quiz Title",
  "mode": "practice",
  "sections": [
    {
      "type": "multi_part",
      "title": "Multi-Part Section",
      "questions": [
        {
          "id": "mp1",
          "question": "Answer the following questions about the solar system:",
          "subQuestions": [
            {
              "id": "mp1-a",
              "question": "Which planet is closest to the Sun?",
              "options": ["Venus", "Mercury", "Mars", "Earth"],
              "correctAnswer": "Mercury",
              "points": 5
            },
            {
              "id": "mp1-b",
              "question": "How many planets are in the solar system?",
              "correctAnswer": 8,
              "tolerance": 0,
              "points": 5
            }
          ],
          "explanation": "Mercury is the closest planet, and there are 8 planets.",
          "points": 10
        }
      ]
    }
  ]
}`
  }
];

const combinedTemplates: PromptTemplate[] = [
  {
    id: 'mixed',
    type: 'Mixed/Full Quiz',
    title: 'Complete Mixed Quiz',
    description: 'Comprehensive quiz with multiple question types.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    icon: <Layers className="h-5 w-5" />,
    template: `Generate a complete JSON quiz with multiple question types for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Include the following question types**:
- Multiple Choice: [NUMBER] questions
- True/False: [NUMBER] questions
- Fill-in-the-Blank: [NUMBER] questions
- Matching: [NUMBER] questions
- Ordering: [NUMBER] questions

Requirements:
- Mode must be "practice"
- Create a separate section for each question type
- Include hints and explanations for all questions
- Follow the exact JSON structure for each question type

Output Format:
{
  "quizId": "unique-id",
  "title": "Comprehensive Quiz Title",
  "mode": "practice",
  "theme": {
    "darkMode": false,
    "primaryColor": "#6366f1"
  },
  "settings": {
    "showHints": true,
    "instantFeedback": true,
    "partialCredit": true
  },
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Multiple Choice Section",
      "questions": [...]
    },
    {
      "type": "true_false",
      "title": "True/False Section",
      "questions": [...]
    },
    {
      "type": "fill_in_blank",
      "title": "Fill in the Blanks",
      "questions": [...]
    },
    {
      "type": "matching",
      "title": "Matching Section",
      "questions": [...]
    },
    {
      "type": "ordering",
      "title": "Ordering Section",
      "questions": [...]
    }
  ]
}

IMPORTANT: Each section's questions must strictly follow its type's format.`
  },
  {
    id: 'timed-test',
    type: 'Timed Test',
    title: 'Timed Test Mode Quiz',
    description: 'Create a timed test with countdown and auto-submit.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a JSON quiz in TEST mode with timer for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Time Limit**: [MINUTES]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "test" (not practice)
- Include timer configuration
- Hints should be disabled in test mode

Output Format:
{
  "quizId": "unique-id",
  "title": "Timed Test Title",
  "mode": "test",
  "timer": {
    "enabled": true,
    "duration": 600,
    "warningAt": 60,
    "autoSubmit": true
  },
  "settings": {
    "showHints": false,
    "instantFeedback": false,
    "shuffleQuestions": true,
    "shuffleOptions": true
  },
  "sections": [
    {
      "type": "multiple_choice_single",
      "title": "Test Questions",
      "questions": [...]
    }
  ]
}`
  }
];

const subjectTemplates: PromptTemplate[] = [
  {
    id: 'exam-prep',
    type: 'Exam Preparation',
    title: 'Exam Preparation Pack',
    description: 'Comprehensive exam prep with varied question types and difficulty levels.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a comprehensive EXAM PREPARATION quiz pack for the JsonQuizzz platform.

**Subject**: [INSERT YOUR TOPIC HERE]
**Exam Type**: [midterm/final/standardized/certification]
**Difficulty**: Progressive (easy → medium → hard)
**Number of Questions**: [INSERT NUMBER] per section

Create a quiz with these sections in order:
1. "multiple_choice_single" - Core Concepts (easy-medium, 10 questions)
2. "true_false" - Quick Fact Check (5 questions)
3. "fill_in_blank" - Key Terms & Definitions (5 questions with dropdown options)
4. "matching" - Concept Relationships (3 questions, 4+ pairs each)
5. "short_answer" - Critical Thinking (3 questions with multiple acceptable answers)
6. "ordering" - Process & Sequence (3 questions)
7. "reading_comprehension" - Applied Knowledge (1 passage with 4 sub-questions)

Requirements:
- Mode: "practice"
- Include detailed explanations that teach, not just state the answer
- Hints should guide thinking, not give away the answer
- Progress from recall → understanding → application
- Include optionFeedback for all MCQ wrong answers
- Points: easy=5, medium=10, hard=15

Output the complete JSON following the exact format for each question type.`
  },
  {
    id: 'vocab-builder',
    type: 'Vocabulary',
    title: 'Vocabulary Builder',
    description: 'Multi-format vocabulary practice with definitions, usage, and context.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a vocabulary builder quiz for the JsonQuizzz platform.

**Subject/Language**: [INSERT YOUR TOPIC HERE]
**Vocabulary Level**: [beginner/intermediate/advanced]
**Number of Words**: [INSERT NUMBER]

Create these sections:
1. "matching" - Match words to definitions (pairs object)
2. "fill_in_blank" - Use words in context sentences (blanks with options)
3. "multiple_choice_single" - Choose the correct definition
4. "error_identification" - Find the misused word in sentences (sentence, errorWord, correction)
5. "highlight_word" - Identify parts of speech in sentences (sentence, words array, correctWords)

Requirements:
- Mode: "practice"
- Use real-world sentences for context
- Include etymology or memory aids in hints
- Explanations should include example usage
- 10 points per question`
  },
  {
    id: 'math-practice',
    type: 'Mathematics',
    title: 'Math Problem Set',
    description: 'Step-by-step math problems with numeric answers and tolerance.',
    recommendedTool: 'ChatGPT (GPT-4)',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a mathematics quiz for the JsonQuizzz platform.

**Math Topic**: [INSERT YOUR TOPIC HERE] (e.g., Algebra, Calculus, Geometry, Statistics)
**Level**: [INSERT LEVEL]
**Number of Problems**: [INSERT NUMBER]

Create these sections:
1. "numeric" - Calculation problems (correctAnswer as number, tolerance for rounding)
2. "multiple_choice_single" - Conceptual understanding (4 options)
3. "ordering" - Order mathematical steps (items shuffled, correctOrder)
4. "fill_in_blank" - Complete equations (blanks with numeric/text options)
5. "true_false" - Mathematical statements

Requirements:
- Mode: "practice"
- Include step-by-step solutions in explanations
- Set appropriate tolerance for decimal answers (e.g., tolerance: 0.01)
- Hints should suggest the method/formula to use
- Use LaTeX-style notation where helpful (e.g., x² for x squared)
- Points: 10-20 based on complexity`
  },
  {
    id: 'language-learning',
    type: 'Language Learning',
    title: 'Language Learning Quiz',
    description: 'Grammar, vocabulary, and comprehension for language learners.',
    recommendedTool: 'ChatGPT, Gemini',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a language learning quiz for the JsonQuizzz platform.

**Target Language**: [INSERT LANGUAGE]
**Proficiency Level**: [A1/A2/B1/B2/C1/C2]
**Focus Area**: [grammar/vocabulary/reading/mixed]
**Number of Questions**: [INSERT NUMBER]

Create these sections:
1. "fill_in_blank" - Grammar exercises (conjugations, prepositions, articles)
2. "matching" - Vocabulary pairs (word → translation)
3. "error_identification" - Find grammar mistakes (sentence, errorWord, correction)
4. "ordering" - Build correct sentences from shuffled words
5. "reading_comprehension" - Short passage with comprehension questions
6. "word_bank" - Fill sentences using word bank (with distractors)
7. "highlight_word" - Identify specific parts of speech

Requirements:
- Mode: "practice"
- Questions should be IN the target language where appropriate
- Explanations can be in English (or learner's native language)
- Include pronunciation tips in hints when relevant
- Points: 5-15 based on difficulty`
  },
  {
    id: 'science-lab',
    type: 'Science',
    title: 'Science & Lab Quiz',
    description: 'Scientific method, lab procedures, and conceptual understanding.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a science quiz for the JsonQuizzz platform.

**Science Subject**: [INSERT YOUR TOPIC HERE] (Biology, Chemistry, Physics, etc.)
**Topic/Chapter**: [INSERT SPECIFIC TOPIC]
**Level**: [INSERT LEVEL]
**Number of Questions**: [INSERT NUMBER]

Create these sections:
1. "multiple_choice_single" - Conceptual questions (4 options, optionFeedback)
2. "true_false" - Scientific facts and common misconceptions
3. "ordering" - Lab procedure steps / process sequences
4. "matching" - Terms to definitions, scientists to discoveries, etc.
5. "numeric" - Calculations with units (include tolerance)
6. "fill_in_blank" - Complete scientific statements
7. "multi_part" - Complex scenarios with multiple sub-questions

Requirements:
- Mode: "practice"
- Address common misconceptions in explanations
- Include safety notes in lab-related hints
- Use proper scientific notation and units
- Points: 5-20 based on complexity`
  },
  {
    id: 'history-social',
    type: 'History/Social Studies',
    title: 'History & Social Studies',
    description: 'Timeline events, cause-effect, and critical analysis.',
    recommendedTool: 'ChatGPT (GPT-4)',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a history/social studies quiz for the JsonQuizzz platform.

**Period/Topic**: [INSERT YOUR TOPIC HERE]
**Region/Focus**: [INSERT REGION]
**Level**: [INSERT LEVEL]
**Number of Questions**: [INSERT NUMBER]

Create these sections:
1. "ordering" - Chronological ordering of events
2. "matching" - People to achievements, dates to events, causes to effects
3. "multiple_choice_single" - Analysis and interpretation questions
4. "reading_comprehension" - Primary source analysis with sub-questions
5. "true_false" - Historical facts vs myths
6. "short_answer" - Brief explanations of significance

Requirements:
- Mode: "practice"
- Include primary source excerpts where possible
- Multiple perspectives in explanations
- Connect events to broader themes
- Points: 5-15 based on complexity`
  },
  {
    id: 'coding-quiz',
    type: 'Programming',
    title: 'Programming & CS Quiz',
    description: 'Code analysis, debugging, algorithms, and data structures.',
    recommendedTool: 'ChatGPT (GPT-4)',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a programming/computer science quiz for the JsonQuizzz platform.

**Language/Topic**: [INSERT YOUR TOPIC HERE] (Python, JavaScript, Data Structures, Algorithms, etc.)
**Level**: [beginner/intermediate/advanced]
**Number of Questions**: [INSERT NUMBER]

Create these sections:
1. "multiple_choice_single" - What does this code output? (include code snippets in questions)
2. "error_identification" - Find the bug in the code (sentence = code line, errorWord = bug, correction = fix)
3. "ordering" - Order algorithm steps / execution flow
4. "fill_in_blank" - Complete code snippets (blanks with code options)
5. "true_false" - Language features and CS concepts
6. "matching" - Match concepts to definitions, Big-O to algorithms
7. "short_answer" - Explain concepts in your own words

Requirements:
- Mode: "practice"
- Use realistic code examples
- Explain why wrong answers are wrong (common mistakes)
- Include time/space complexity in algorithm explanations
- Points: 10-20 based on difficulty`
  },
  {
    id: 'medical-nursing',
    type: 'Medical/Nursing',
    title: 'Medical & Nursing Practice',
    description: 'Clinical scenarios, pharmacology, and patient care.',
    recommendedTool: 'ChatGPT (GPT-4)',
    icon: <Sparkles className="h-5 w-5" />,
    template: `Generate a medical/nursing practice quiz for the JsonQuizzz platform.

**Specialty**: [INSERT YOUR TOPIC HERE] (Pharmacology, Anatomy, Patient Care, etc.)
**Exam Type**: [NCLEX-style/USMLE-style/general]
**Number of Questions**: [INSERT NUMBER]

Create these sections:
1. "multiple_choice_single" - Clinical scenario questions (NCLEX-style, 4 options)
2. "multiple_choice_multiple" - Select ALL that apply (correctAnswers array)
3. "ordering" - Priority/sequence of interventions
4. "matching" - Drug names to classifications, symptoms to conditions
5. "true_false" - Pharmacology facts, normal lab values
6. "reading_comprehension" - Patient case study with follow-up questions

Requirements:
- Mode: "practice"
- Use realistic clinical scenarios
- Include rationale for why each wrong answer is incorrect
- Reference evidence-based guidelines in explanations
- Add safety warnings in hints where applicable
- Points: 10-15`
  }
];


function PromptTemplatesContent() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customizations, setCustomizations] = useState<Record<string, { topic: string; difficulty: string; count: string }>>({});

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCustomizedPrompt = (template: PromptTemplate) => {
    const custom = customizations[template.id] || { topic: '', difficulty: 'medium', count: '5' };
    let prompt = template.template;
    
    if (custom.topic) {
      prompt = prompt.replace('[INSERT YOUR TOPIC HERE]', custom.topic);
    }
    if (custom.difficulty) {
      prompt = prompt.replace('[easy/medium/hard]', custom.difficulty);
    }
    if (custom.count) {
      prompt = prompt.replace(/\[INSERT NUMBER\]/g, custom.count);
      prompt = prompt.replace(/\[NUMBER\]/g, custom.count);
    }
    
    return prompt;
  };

  const updateCustomization = (id: string, field: string, value: string) => {
    setCustomizations(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const renderTemplateCard = (template: PromptTemplate) => (
    <AccordionItem 
      key={template.id} 
      value={template.id}
      className="border rounded-lg px-4"
    >
      <AccordionTrigger className="hover:no-underline">
        <div className="flex items-center gap-3 text-left">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            {template.icon}
          </div>
          <div>
            <p className="font-medium">{template.title}</p>
            <p className="text-sm text-muted-foreground">{template.description}</p>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="space-y-4 pt-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Recommended:</span>
          <span className="px-2 py-1 bg-primary/10 rounded text-primary font-medium text-xs">
            {template.recommendedTool}
          </span>
          <span className="text-muted-foreground">Type:</span>
          <code className="px-2 py-1 bg-muted rounded text-xs">
            {template.type}
          </code>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Label htmlFor={`${template.id}-topic`}>Topic</Label>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>The subject you want questions about</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id={`${template.id}-topic`}
              placeholder="e.g., World War II"
              value={customizations[template.id]?.topic || ''}
              onChange={(e) => updateCustomization(template.id, 'topic', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Label htmlFor={`${template.id}-difficulty`}>Difficulty</Label>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>How challenging the questions should be</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id={`${template.id}-difficulty`}
              placeholder="easy, medium, or hard"
              value={customizations[template.id]?.difficulty || ''}
              onChange={(e) => updateCustomization(template.id, 'difficulty', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Label htmlFor={`${template.id}-count`}>Questions</Label>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Number of questions to generate</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id={`${template.id}-count`}
              type="number"
              placeholder="5"
              value={customizations[template.id]?.count || ''}
              onChange={(e) => updateCustomization(template.id, 'count', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label>Prompt Template</Label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCopy(getCustomizedPrompt(template), template.id)}
            >
              {copiedId === template.id ? (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Prompt
                </>
              )}
            </Button>
          </div>
          <Textarea
            value={getCustomizedPrompt(template)}
            readOnly
            className="min-h-[200px] font-mono text-xs"
          />
        </div>

        {template.example && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Example Output</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy(template.example!, `${template.id}-example`)}
              >
                {copiedId === `${template.id}-example` ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Example
                  </>
                )}
              </Button>
            </div>
            <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs max-h-[300px]">
              {template.example}
            </pre>
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );

  return (
    <>
      <SEO 
        title="AI Prompt Templates for Quiz Generation"
        description="Ready-to-use AI prompts for generating quizzes with ChatGPT, Gemini, and other AI tools. Templates for all 18+ question types including multiple choice, fill-in-blank, ordering, crossword, and more."
        keywords="AI quiz prompts, ChatGPT quiz generator, Gemini quiz prompts, AI quiz creation, quiz prompt templates, educational AI prompts, multiple choice quiz, fill in blank quiz, crossword puzzle generator"
        canonicalUrl="/prompt-templates"
      />
      <div className="min-h-screen bg-background">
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
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Prompt Templates</h1>
                <p className="text-sm text-muted-foreground">
                  Use these prompts with AI tools to generate quiz JSON
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <Card className="bg-accent/50">
            <CardContent className="flex items-start gap-4 pt-6">
              <Lightbulb className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
              <div className="space-y-2 text-sm">
                <p className="font-medium">How to use these templates:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Choose a question type template below</li>
                  <li>Customize the topic, difficulty, and number of questions</li>
                  <li>Copy the prompt and paste it into your AI tool (ChatGPT, Gemini, etc.)</li>
                  <li>Copy the generated JSON and paste it into JsonQuizzz</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Prompt Builder + AI Quiz Kit CTA */}
          <Card className="bg-primary/5 border-primary/30">
            <CardContent className="flex flex-col sm:flex-row items-center gap-4 pt-6">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <p className="font-medium">Want a fully customized prompt?</p>
                <p className="text-sm text-muted-foreground">
                  Use our interactive Prompt Builder, or grab the AI Quiz Kit to teach NotebookLM / ChatGPT / Gemini / Claude the JsonQuizzz schema in one upload.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Button asChild>
                  <Link to="/prompt-builder">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Open Prompt Builder
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/ai-quiz-kit">
                    <Wand2 className="h-4 w-4 mr-2" />
                    AI Quiz Kit
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic" className="text-xs sm:text-sm">Basic</TabsTrigger>
              <TabsTrigger value="advanced" className="text-xs sm:text-sm">Advanced</TabsTrigger>
              <TabsTrigger value="media" className="text-xs sm:text-sm">Media</TabsTrigger>
              <TabsTrigger value="combined" className="text-xs sm:text-sm">Combined</TabsTrigger>
              <TabsTrigger value="subjects" className="text-xs sm:text-sm">Subjects</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="mt-6">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Basic Question Types</CardTitle>
                  <CardDescription>
                    Standard question formats for most quizzes
                  </CardDescription>
                </CardHeader>
              </Card>
              <Accordion type="single" collapsible className="space-y-4">
                {basicTemplates.map(renderTemplateCard)}
              </Accordion>
            </TabsContent>

            <TabsContent value="advanced" className="mt-6">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Advanced Question Types</CardTitle>
                  <CardDescription>
                    Interactive and complex question formats
                  </CardDescription>
                </CardHeader>
              </Card>
              <Accordion type="single" collapsible className="space-y-4">
                {advancedTemplates.map(renderTemplateCard)}
              </Accordion>
            </TabsContent>

            <TabsContent value="media" className="mt-6">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Media & Special Types</CardTitle>
                  <CardDescription>
                    Image, audio, video, and puzzle-based questions
                  </CardDescription>
                </CardHeader>
              </Card>
              <Accordion type="single" collapsible className="space-y-4">
                {mediaTemplates.map(renderTemplateCard)}
              </Accordion>
            </TabsContent>

            <TabsContent value="combined" className="mt-6">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Combined & Special Modes</CardTitle>
                  <CardDescription>
                    Mixed quizzes and timed test configurations
                  </CardDescription>
                </CardHeader>
              </Card>
              <Accordion type="single" collapsible className="space-y-4">
                {combinedTemplates.map(renderTemplateCard)}
              </Accordion>
            </TabsContent>

            <TabsContent value="subjects" className="mt-6">
              <Card className="mb-4">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Subject-Specific Templates</CardTitle>
                  <CardDescription>
                    Ready-made prompts for specific subjects — exam prep, math, science, languages, coding, medical, and more
                  </CardDescription>
                </CardHeader>
              </Card>
              <Accordion type="single" collapsible className="space-y-4">
                {subjectTemplates.map(renderTemplateCard)}
              </Accordion>
            </TabsContent>
          </Tabs>

          {/* Help Link */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="py-6 text-center">
              <p className="text-muted-foreground mb-3">
                Need more help understanding the JSON format?
              </p>
              <Button variant="outline" asChild>
                <Link to="/faq">
                  <HelpCircle className="h-4 w-4 mr-2" />
                  Visit our FAQ
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

export function PromptTemplates() {
  return (
    <ThemeProvider>
      <PromptTemplatesContent />
    </ThemeProvider>
  );
}
