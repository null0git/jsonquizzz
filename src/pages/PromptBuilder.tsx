import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Copy, CheckCircle2, ArrowLeft, Sparkles, Wand2, BookOpen, GraduationCap,
  Settings2, Layers, Timer, Eye, Shuffle, Brain, Target, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/context/ThemeContext';

interface QuestionTypeConfig {
  type: string;
  label: string;
  count: number;
  enabled: boolean;
}

const ALL_QUESTION_TYPES: QuestionTypeConfig[] = [
  { type: 'multiple_choice_single', label: 'Multiple Choice', count: 5, enabled: true },
  { type: 'multiple_choice_multiple', label: 'Multiple Select', count: 3, enabled: false },
  { type: 'true_false', label: 'True/False', count: 5, enabled: true },
  { type: 'numeric', label: 'Numeric', count: 3, enabled: false },
  { type: 'short_answer', label: 'Short Answer', count: 3, enabled: false },
  { type: 'matching', label: 'Matching', count: 2, enabled: false },
  { type: 'fill_in_blank', label: 'Fill-in-the-Blank', count: 3, enabled: false },
  { type: 'word_bank', label: 'Word Bank', count: 3, enabled: false },
  { type: 'ordering', label: 'Ordering', count: 2, enabled: false },
  { type: 'error_identification', label: 'Error Identification', count: 3, enabled: false },
  { type: 'reading_comprehension', label: 'Reading Comprehension', count: 1, enabled: false },
  { type: 'highlight_word', label: 'Highlight Words', count: 3, enabled: false },
  { type: 'crossword', label: 'Crossword Puzzle', count: 1, enabled: false },
  { type: 'multi_part', label: 'Multi-Part', count: 2, enabled: false },
  { type: 'multiple_choice_image', label: 'Image Choice', count: 2, enabled: false },
];

const SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science',
  'History', 'Geography', 'English Language', 'Literature', 'Economics',
  'Psychology', 'Philosophy', 'Art History', 'Music Theory', 'Political Science',
  'Sociology', 'Environmental Science', 'Astronomy', 'Medicine', 'Law',
  'Business', 'Accounting', 'Statistics', 'Engineering', 'Nursing',
  'Foreign Language', 'Religious Studies', 'Physical Education', 'Custom Topic'
];

const GRADE_LEVELS = [
  'Elementary (K-5)', 'Middle School (6-8)', 'High School (9-12)',
  'AP/IB Level', 'Undergraduate', 'Graduate', 'Professional/Certification'
];

const BLOOM_LEVELS = [
  { value: 'remember', label: 'Remember', desc: 'Recall facts and basic concepts' },
  { value: 'understand', label: 'Understand', desc: 'Explain ideas or concepts' },
  { value: 'apply', label: 'Apply', desc: 'Use information in new situations' },
  { value: 'analyze', label: 'Analyze', desc: 'Draw connections among ideas' },
  { value: 'evaluate', label: 'Evaluate', desc: 'Justify a stand or decision' },
  { value: 'create', label: 'Create', desc: 'Produce new or original work' },
];

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Portuguese', 'Italian',
  'Arabic', 'Chinese', 'Japanese', 'Korean', 'Hindi', 'Turkish',
  'Russian', 'Dutch', 'Swedish', 'Amharic', 'Swahili'
];

function PromptBuilderContent() {
  const [copied, setCopied] = useState(false);
  
  // Basic settings
  const [subject, setSubject] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [specificTopics, setSpecificTopics] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState('English');
  
  // Question types
  const [questionTypes, setQuestionTypes] = useState<QuestionTypeConfig[]>(ALL_QUESTION_TYPES);
  
  // Advanced settings
  const [quizMode, setQuizMode] = useState<'practice' | 'test'>('practice');
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [showHints, setShowHints] = useState(true);
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [partialCredit, setPartialCredit] = useState(true);
  const [bloomLevels, setBloomLevels] = useState<string[]>(['remember', 'understand', 'apply']);
  const [includeExplanations, setIncludeExplanations] = useState(true);
  const [includeOptionFeedback, setIncludeOptionFeedback] = useState(true);
  const [pointsPerQuestion, setPointsPerQuestion] = useState([10]);
  const [learningObjectives, setLearningObjectives] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const toggleQuestionType = (type: string) => {
    setQuestionTypes(prev =>
      prev.map(qt => qt.type === type ? { ...qt, enabled: !qt.enabled } : qt)
    );
  };

  const updateQuestionCount = (type: string, count: number) => {
    setQuestionTypes(prev =>
      prev.map(qt => qt.type === type ? { ...qt, count: Math.max(1, count) } : qt)
    );
  };

  const toggleBloom = (level: string) => {
    setBloomLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const enabledTypes = useMemo(() => questionTypes.filter(qt => qt.enabled), [questionTypes]);
  const totalQuestions = useMemo(() => enabledTypes.reduce((sum, qt) => sum + qt.count, 0), [enabledTypes]);

  const topic = subject === 'Custom Topic' ? customTopic : subject;

  const generatedPrompt = useMemo(() => {
    if (!topic) return '';

    const sectionInstructions = enabledTypes.map(qt => {
      const formatMap: Record<string, string> = {
        'multiple_choice_single': `- **${qt.label}** (${qt.count} questions): type "multiple_choice_single". Fields: options (array of 4 strings), correctAnswer (string matching one option), optionFeedback (object mapping wrong options to explanations)`,
        'multiple_choice_multiple': `- **${qt.label}** (${qt.count} questions): type "multiple_choice_multiple". Fields: options (array of 4+ strings), correctAnswers (array of correct strings), optionFeedback`,
        'true_false': `- **${qt.label}** (${qt.count} questions): type "true_false". Fields: correctAnswer (boolean true/false)`,
        'numeric': `- **${qt.label}** (${qt.count} questions): type "numeric". Fields: correctAnswer (number), tolerance (number for acceptable range ±)`,
        'short_answer': `- **${qt.label}** (${qt.count} questions): type "short_answer". Fields: correctAnswers (array of acceptable strings), caseSensitive (boolean, usually false)`,
        'matching': `- **${qt.label}** (${qt.count} questions): type "matching". Fields: pairs (object mapping left items to right items, minimum 3 pairs)`,
        'fill_in_blank': `- **${qt.label}** (${qt.count} questions): type "fill_in_blank". Use _____ in question text. Fields: blanks (array of {options: string[], correctAnswer: string})`,
        'word_bank': `- **${qt.label}** (${qt.count} questions): type "word_bank". Use _____ in question text. Fields: blanks (array of {correctAnswer: string}), wordBank (array of all words including distractors)`,
        'ordering': `- **${qt.label}** (${qt.count} questions): type "ordering". Fields: items (shuffled array), correctOrder (correctly ordered array)`,
        'error_identification': `- **${qt.label}** (${qt.count} questions): type "error_identification". Fields: sentence (string with error), errorWord (the wrong word), correction (the right word)`,
        'reading_comprehension': `- **${qt.label}** (${qt.count} questions): type "reading_comprehension". Fields: passage (text), subQuestions (array of {id, question, options, correctAnswer, explanation, points})`,
        'highlight_word': `- **${qt.label}** (${qt.count} questions): type "highlight_word". Fields: sentence (full text), words (array of individual words), correctWords (words to select)`,
        'crossword': `- **${qt.label}** (${qt.count} questions): type "crossword". Fields: gridSize (number), clues (array of {id, clue, answer, direction: "across"|"down", startRow, startCol}). Ensure words intersect properly on the grid.`,
        'multi_part': `- **${qt.label}** (${qt.count} questions): type "multi_part". Fields: subQuestions (array of {id, question, options, correctAnswer, explanation, points})`,
        'multiple_choice_image': `- **${qt.label}** (${qt.count} questions): type "multiple_choice_image". Fields: options (array of {id: "A"/"B"/"C"/"D", imageUrl, altText}), correctAnswer (option id)`,
      };
      return formatMap[qt.type] || '';
    }).filter(Boolean).join('\n');

    const bloomDesc = bloomLevels.length > 0
      ? `\n**Bloom's Taxonomy Levels**: ${bloomLevels.map(l => BLOOM_LEVELS.find(b => b.value === l)?.label).join(', ')}`
      : '';

    const timerConfig = timerEnabled
      ? `\n\nInclude timer configuration:
"timer": {
  "enabled": true,
  "duration": ${timerMinutes * 60},
  "warningAt": ${Math.min(60, timerMinutes * 60)},
  "autoSubmit": true
}`
      : '';

    const settingsConfig = `
"settings": {
  "showHints": ${showHints},
  "showExplanations": ${includeExplanations},
  "instantFeedback": ${instantFeedback},
  "partialCredit": ${partialCredit},
  "shuffleQuestions": ${shuffleQuestions},
  "shuffleOptions": ${shuffleOptions}
}`;

    const objectivesSection = learningObjectives
      ? `\n**Learning Objectives**:\n${learningObjectives}`
      : '';

    const additionalSection = additionalInstructions
      ? `\n**Additional Instructions**:\n${additionalInstructions}`
      : '';

    const langNote = language !== 'English'
      ? `\n**IMPORTANT**: Generate ALL question text, options, hints, and explanations in **${language}**. Only the JSON keys must remain in English.`
      : '';

    return `Generate a complete JSON quiz for the JsonQuizzz platform.

**Subject**: ${topic}${specificTopics ? `\n**Specific Topics/Chapters**: ${specificTopics}` : ''}
**Grade Level**: ${gradeLevel || 'General'}
**Difficulty**: ${difficulty}
**Language**: ${language}${langNote}${bloomDesc}${objectivesSection}
**Total Questions**: ${totalQuestions} across ${enabledTypes.length} section(s)
**Points per Question**: ${pointsPerQuestion[0]}

## Question Types & Formats

Create one section per question type with the following:

${sectionInstructions}

## Requirements

1. Mode must be "${quizMode}"${timerConfig}
2. Every question MUST have: id (unique string), question, ${includeExplanations ? 'explanation, ' : ''}${showHints ? 'hint, ' : ''}points (${pointsPerQuestion[0]})
${includeOptionFeedback ? '3. For MCQ types, include optionFeedback explaining why wrong answers are incorrect\n' : ''}4. Make questions progressively harder within each section
5. Ensure all correct answers are unambiguous and factually accurate
6. Use real-world examples and scenarios when possible
7. For matching/ordering, include enough items to be challenging but fair${additionalSection}

## Output JSON Structure

\`\`\`json
{
  "quizId": "auto-generated-id",
  "title": "Quiz Title about ${topic}",
  "mode": "${quizMode}",${timerEnabled ? `
  "timer": { "enabled": true, "duration": ${timerMinutes * 60}, "warningAt": ${Math.min(60, timerMinutes * 60)}, "autoSubmit": true },` : ''}
  ${settingsConfig},
  "sections": [
    {
      "type": "[question_type]",
      "title": "[Section Title]",
      "questions": [...]
    }
  ]
}
\`\`\`

CRITICAL: Return ONLY valid JSON. No markdown, no explanation outside the JSON. Each section's questions must strictly follow the format specified above for that type.`;
  }, [topic, specificTopics, gradeLevel, difficulty, language, enabledTypes, totalQuestions,
      quizMode, timerEnabled, timerMinutes, showHints, instantFeedback, partialCredit,
      shuffleQuestions, shuffleOptions, includeExplanations, includeOptionFeedback,
      pointsPerQuestion, bloomLevels, learningObjectives, additionalInstructions]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <SEO
        title="AI Quiz Prompt Builder - Create Custom Quiz Prompts"
        description="Interactive prompt builder for generating custom quizzes with AI. Configure question types, difficulty, Bloom's taxonomy levels, and more."
        canonicalUrl="/prompt-builder"
      />
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between mb-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/prompt-templates">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Templates
                </Link>
              </Button>
              <DarkModeToggle />
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Wand2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold">Prompt Builder</h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Build custom AI prompts step-by-step
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-4 sm:py-6">
          <div className="grid lg:grid-cols-[1fr,1fr] gap-6">
            {/* Left: Configuration */}
            <div className="space-y-4 sm:space-y-6">
              {/* Step 1: Subject */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    1. Subject & Topic
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Subject Area</Label>
                    <Select value={subject} onValueChange={setSubject}>
                      <SelectTrigger><SelectValue placeholder="Choose a subject..." /></SelectTrigger>
                      <SelectContent>
                        {SUBJECTS.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {subject === 'Custom Topic' && (
                    <div className="space-y-2">
                      <Label>Custom Topic</Label>
                      <Input
                        placeholder="e.g., Organic Chemistry Reactions"
                        value={customTopic}
                        onChange={e => setCustomTopic(e.target.value)}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Specific Topics / Chapters (optional)</Label>
                    <Input
                      placeholder="e.g., Chapter 5: Photosynthesis, Cell Division"
                      value={specificTopics}
                      onChange={e => setSpecificTopics(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Grade Level</Label>
                      <Select value={gradeLevel} onValueChange={setGradeLevel}>
                        <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                          {GRADE_LEVELS.map(g => (
                            <SelectItem key={g} value={g}>{g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Difficulty</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                          <SelectItem value="mixed">Mixed (Progressive)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Language</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map(l => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Step 2: Question Types */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" />
                    2. Question Types
                    <Badge variant="secondary" className="ml-auto">{totalQuestions} total</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {questionTypes.map(qt => (
                      <div key={qt.type} className="flex items-center gap-3 py-1.5">
                        <Checkbox
                          checked={qt.enabled}
                          onCheckedChange={() => toggleQuestionType(qt.type)}
                        />
                        <span className={`flex-1 text-sm ${qt.enabled ? '' : 'text-muted-foreground'}`}>
                          {qt.label}
                        </span>
                        {qt.enabled && (
                          <Input
                            type="number"
                            min={1}
                            max={50}
                            value={qt.count}
                            onChange={e => updateQuestionCount(qt.type, parseInt(e.target.value) || 1)}
                            className="w-16 h-8 text-center text-sm"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <Separator className="my-3" />
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setQuestionTypes(prev => prev.map(qt => ({ ...qt, enabled: true })))}>
                      Select All
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setQuestionTypes(ALL_QUESTION_TYPES)}>
                      Reset
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Step 3: Bloom's Taxonomy */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Brain className="h-4 w-4 text-primary" />
                    3. Bloom's Taxonomy
                  </CardTitle>
                  <CardDescription className="text-xs">Target cognitive complexity levels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {BLOOM_LEVELS.map(level => (
                      <button
                        key={level.value}
                        onClick={() => toggleBloom(level.value)}
                        className={`p-2 rounded-lg border text-left transition-colors text-xs ${
                          bloomLevels.includes(level.value)
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
                        }`}
                      >
                        <p className="font-medium">{level.label}</p>
                        <p className="text-[10px] opacity-70">{level.desc}</p>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Step 4: Quiz Settings */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-primary" />
                    4. Quiz Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Mode</Label>
                      <Select value={quizMode} onValueChange={(v: 'practice' | 'test') => setQuizMode(v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="practice">Practice</SelectItem>
                          <SelectItem value="test">Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Points/Question</Label>
                      <div className="flex items-center gap-2">
                        <Slider
                          value={pointsPerQuestion}
                          onValueChange={setPointsPerQuestion}
                          min={1}
                          max={50}
                          step={1}
                          className="flex-1"
                        />
                        <span className="text-sm font-mono w-8 text-center">{pointsPerQuestion[0]}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Timer className="h-4 w-4 text-muted-foreground" />
                        <Label>Timer</Label>
                      </div>
                      <Switch checked={timerEnabled} onCheckedChange={setTimerEnabled} />
                    </div>
                    {timerEnabled && (
                      <div className="flex items-center gap-2 pl-6">
                        <Input
                          type="number"
                          min={1}
                          max={180}
                          value={timerMinutes}
                          onChange={e => setTimerMinutes(parseInt(e.target.value) || 30)}
                          className="w-20 h-8"
                        />
                        <span className="text-sm text-muted-foreground">minutes</span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Show Hints', icon: Eye, state: showHints, setter: setShowHints },
                      { label: 'Instant Feedback', icon: Zap, state: instantFeedback, setter: setInstantFeedback },
                      { label: 'Partial Credit', icon: Target, state: partialCredit, setter: setPartialCredit },
                      { label: 'Shuffle Questions', icon: Shuffle, state: shuffleQuestions, setter: setShuffleQuestions },
                      { label: 'Shuffle Options', icon: Shuffle, state: shuffleOptions, setter: setShuffleOptions },
                      { label: 'Explanations', icon: BookOpen, state: includeExplanations, setter: setIncludeExplanations },
                      { label: 'Option Feedback', icon: Target, state: includeOptionFeedback, setter: setIncludeOptionFeedback },
                    ].map(({ label, state, setter }) => (
                      <div key={label} className="flex items-center justify-between">
                        <Label className="text-xs">{label}</Label>
                        <Switch checked={state} onCheckedChange={setter} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Step 5: Advanced */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    5. Learning Goals (Optional)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <Label>Learning Objectives</Label>
                    <Textarea
                      placeholder="e.g., Students should be able to explain photosynthesis, identify plant cell structures..."
                      value={learningObjectives}
                      onChange={e => setLearningObjectives(e.target.value)}
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Additional Instructions</Label>
                    <Textarea
                      placeholder="e.g., Focus on real-world applications, include diagrams references, avoid overly technical jargon..."
                      value={additionalInstructions}
                      onChange={e => setAdditionalInstructions(e.target.value)}
                      className="min-h-[60px]"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Generated Prompt */}
            <div className="lg:sticky lg:top-20 lg:self-start space-y-4">
              <Card className="border-primary/30">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Generated Prompt
                    </CardTitle>
                    <Button
                      onClick={handleCopy}
                      disabled={!generatedPrompt}
                      size="sm"
                    >
                      {copied ? (
                        <><CheckCircle2 className="h-4 w-4 mr-1" /> Copied!</>
                      ) : (
                        <><Copy className="h-4 w-4 mr-1" /> Copy</>
                      )}
                    </Button>
                  </div>
                  <CardDescription className="text-xs">
                    {generatedPrompt
                      ? `${totalQuestions} questions · ${enabledTypes.length} sections · ${difficulty}`
                      : 'Configure options to generate a prompt'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {generatedPrompt ? (
                    <Textarea
                      value={generatedPrompt}
                      readOnly
                      className="min-h-[400px] lg:min-h-[600px] font-mono text-xs leading-relaxed"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                      <Wand2 className="h-12 w-12 mb-4 opacity-30" />
                      <p className="text-sm">Select a subject to get started</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-accent/50">
                <CardContent className="py-4">
                  <p className="text-xs text-muted-foreground">
                    <strong>Tip:</strong> Copy this prompt and paste it into ChatGPT (GPT-4), Gemini Pro, or Claude. 
                    Then copy the JSON output and paste it into JsonQuizzz to play the quiz.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function PromptBuilder() {
  return (
    <ThemeProvider>
      <PromptBuilderContent />
    </ThemeProvider>
  );
}
