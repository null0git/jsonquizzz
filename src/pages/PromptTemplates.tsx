import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  HelpCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';

interface PromptTemplate {
  id: string;
  type: string;
  title: string;
  description: string;
  recommendedTool: string;
  template: string;
  example?: string;
}

const promptTemplates: PromptTemplate[] = [
  {
    id: 'mcq',
    type: 'Multiple Choice (Single Answer)',
    title: 'Generate Multiple Choice Questions',
    description: 'Create questions with 4 options where only one answer is correct.',
    recommendedTool: 'ChatGPT, Gemini',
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
          "explanation": "Mitochondria produce ATP through cellular respiration, earning them the nickname 'powerhouse of the cell'.",
          "points": 10
        }
      ]
    }
  ]
}`
  },
  {
    id: 'tf',
    type: 'True/False',
    title: 'Generate True/False Questions',
    description: 'Create simple true or false statements for quick knowledge checks.',
    recommendedTool: 'ChatGPT, NotebookLM',
    template: `Generate a JSON quiz with true/false questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswer must be a boolean (true or false)
- Include clear explanations for each answer
- Include optional hints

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
    type: 'Numeric',
    title: 'Generate Numeric Questions',
    description: 'Create questions requiring numerical answers with tolerance.',
    recommendedTool: 'ChatGPT, Gemini',
    template: `Generate a JSON quiz with numeric questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswer must be a number
- Include tolerance for acceptable range (e.g., tolerance: 0.5 means ±0.5)
- Include clear explanations with the calculation steps
- Include optional hints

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
    type: 'Short Answer',
    title: 'Generate Short Answer Questions',
    description: 'Create questions with multiple acceptable text answers.',
    recommendedTool: 'ChatGPT, NotebookLM',
    template: `Generate a JSON quiz with short answer questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Questions**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- correctAnswers must be an array of acceptable answers
- caseSensitive should be false (unless case matters)
- Include clear explanations
- Include optional hints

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
    type: 'Matching',
    title: 'Generate Matching Questions',
    description: 'Create questions where students match left items to right items.',
    recommendedTool: 'ChatGPT, Gemini',
    template: `Generate a JSON quiz with matching questions for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Number of Pairs per Question**: [INSERT NUMBER]

Requirements:
- Mode must be "practice"
- pairs must be an object mapping left items to right items
- Include at least 3 pairs per question
- Include clear explanations
- Include optional hints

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
            "Left Item 3": "Right Item 3",
            "Left Item 4": "Right Item 4"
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
          "explanation": "Paris is the capital of France, Tokyo is the capital of Japan, Brasília (not Rio or São Paulo) is the capital of Brazil, and Canberra (not Sydney) is the capital of Australia.",
          "points": 20
        }
      ]
    }
  ]
}`
  },
  {
    id: 'mixed',
    type: 'Mixed/Full Quiz',
    title: 'Generate Complete Mixed Quiz',
    description: 'Create a comprehensive quiz with multiple question types.',
    recommendedTool: 'ChatGPT (GPT-4), Gemini Pro',
    template: `Generate a complete JSON quiz with multiple question types for the JsonQuizzz platform.

**Topic**: [INSERT YOUR TOPIC HERE]
**Difficulty**: [easy/medium/hard]
**Include the following question types**:
- Multiple Choice: [NUMBER] questions
- True/False: [NUMBER] questions
- Numeric: [NUMBER] questions
- Short Answer: [NUMBER] questions
- Matching: [NUMBER] questions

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
      "type": "numeric",
      "title": "Numeric Section",
      "questions": [...]
    },
    {
      "type": "short_answer",
      "title": "Short Answer Section",
      "questions": [...]
    },
    {
      "type": "matching",
      "title": "Matching Section",
      "questions": [...]
    }
  ]
}

IMPORTANT: Each section's questions must strictly follow its type's format as specified above.`
  }
];

export function PromptTemplates() {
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
      prompt = prompt.replace('[INSERT NUMBER]', custom.count);
      prompt = prompt.replace('[NUMBER]', custom.count);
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

  return (
    <>
      <SEO 
        title="AI Prompt Templates for Quiz Generation"
        description="Ready-to-use AI prompts for generating quizzes with ChatGPT, Gemini, and other AI tools. Create multiple choice, true/false, matching, numeric, and short answer questions instantly."
        keywords="AI quiz prompts, ChatGPT quiz generator, Gemini quiz prompts, AI quiz creation, quiz prompt templates, educational AI prompts"
        canonicalUrl="/prompt-templates"
      />
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <Button variant="ghost" size="sm" asChild className="mb-2">
              <Link to="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Quiz
              </Link>
            </Button>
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
                <li>Copy the prompt and paste it into your AI tool</li>
                <li>Copy the generated JSON and paste it into JsonQuizzz</li>
              </ol>
            </div>
          </CardContent>
        </Card>

        <Accordion type="single" collapsible className="space-y-4">
          {promptTemplates.map((template) => (
            <AccordionItem 
              key={template.id} 
              value={template.id}
              className="border rounded-lg px-4"
            >
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3 text-left">
                  <BookOpen className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="font-medium">{template.type}</p>
                    <p className="text-sm text-muted-foreground">{template.description}</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Recommended:</span>
                  <span className="px-2 py-1 bg-primary/10 rounded text-primary font-medium">
                    {template.recommendedTool}
                  </span>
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
                    <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-xs">
                      {template.example}
                    </pre>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
    </>
  );
}
