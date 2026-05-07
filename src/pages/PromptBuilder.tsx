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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Copy, CheckCircle2, ArrowLeft, Sparkles, Wand2, BookOpen, GraduationCap,
  Settings2, Layers, Timer, Eye, Shuffle, Brain, Target, Zap, ChevronDown,
  Palette, Globe, FileText, Users, AlertTriangle, BarChart3, Lightbulb,
  MessageSquare, ImageIcon, Hash, ListOrdered, Puzzle, Pen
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
  icon: React.ElementType;
}

const ALL_QUESTION_TYPES: QuestionTypeConfig[] = [
  { type: 'multiple_choice_single', label: 'Multiple Choice', count: 5, enabled: true, icon: ListOrdered },
  { type: 'multiple_choice_multiple', label: 'Multiple Select', count: 3, enabled: false, icon: CheckCircle2 },
  { type: 'true_false', label: 'True/False', count: 5, enabled: true, icon: AlertTriangle },
  { type: 'numeric', label: 'Numeric', count: 3, enabled: false, icon: Hash },
  { type: 'short_answer', label: 'Short Answer', count: 3, enabled: false, icon: Pen },
  { type: 'matching', label: 'Matching', count: 2, enabled: false, icon: Puzzle },
  { type: 'fill_in_blank', label: 'Fill-in-the-Blank', count: 3, enabled: false, icon: MessageSquare },
  { type: 'word_bank', label: 'Word Bank', count: 3, enabled: false, icon: BookOpen },
  { type: 'ordering', label: 'Ordering', count: 2, enabled: false, icon: ListOrdered },
  { type: 'error_identification', label: 'Error Identification', count: 3, enabled: false, icon: AlertTriangle },
  { type: 'reading_comprehension', label: 'Reading Comprehension', count: 1, enabled: false, icon: FileText },
  { type: 'highlight_word', label: 'Highlight Words', count: 3, enabled: false, icon: Lightbulb },
  { type: 'crossword', label: 'Crossword Puzzle', count: 1, enabled: false, icon: Puzzle },
  { type: 'multi_part', label: 'Multi-Part', count: 2, enabled: false, icon: Layers },
  { type: 'multiple_choice_image', label: 'Image Choice', count: 2, enabled: false, icon: ImageIcon },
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
  { value: 'remember', label: 'Remember', desc: 'Recall facts and basic concepts', color: 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-400' },
  { value: 'understand', label: 'Understand', desc: 'Explain ideas or concepts', color: 'bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-400' },
  { value: 'apply', label: 'Apply', desc: 'Use information in new situations', color: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-400' },
  { value: 'analyze', label: 'Analyze', desc: 'Draw connections among ideas', color: 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400' },
  { value: 'evaluate', label: 'Evaluate', desc: 'Justify a stand or decision', color: 'bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400' },
  { value: 'create', label: 'Create', desc: 'Produce new or original work', color: 'bg-purple-500/10 border-purple-500/30 text-purple-700 dark:text-purple-400' },
];

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Portuguese', 'Italian',
  'Arabic', 'Chinese', 'Japanese', 'Korean', 'Hindi', 'Turkish',
  'Russian', 'Dutch', 'Swedish', 'Amharic', 'Swahili', 'Thai',
  'Vietnamese', 'Indonesian', 'Malay', 'Polish', 'Czech', 'Romanian',
  'Greek', 'Hebrew', 'Urdu', 'Bengali', 'Tamil', 'Telugu'
];

const TONES = [
  { value: 'academic', label: 'Academic', desc: 'Formal, scholarly language' },
  { value: 'conversational', label: 'Conversational', desc: 'Friendly, approachable' },
  { value: 'clinical', label: 'Clinical', desc: 'Precise, medical/scientific' },
  { value: 'playful', label: 'Playful', desc: 'Fun, engaging for younger students' },
  { value: 'professional', label: 'Professional', desc: 'Business-like, certification-ready' },
  { value: 'socratic', label: 'Socratic', desc: 'Thought-provoking, inquiry-based' },
];

const QUESTION_STYLES = [
  { value: 'scenario', label: 'Scenario-Based', desc: 'Real-world situations and case studies' },
  { value: 'conceptual', label: 'Conceptual', desc: 'Theory and understanding focused' },
  { value: 'computational', label: 'Computational', desc: 'Math and calculation focused' },
  { value: 'analytical', label: 'Analytical', desc: 'Data interpretation and analysis' },
  { value: 'recall', label: 'Fact Recall', desc: 'Direct knowledge testing' },
  { value: 'application', label: 'Applied', desc: 'Practical application of knowledge' },
];

const DISTRACTOR_STRATEGIES = [
  { value: 'common_misconceptions', label: 'Common Misconceptions', desc: 'Based on typical student errors' },
  { value: 'plausible', label: 'Plausible Alternatives', desc: 'Realistic but incorrect options' },
  { value: 'graduated', label: 'Graduated Difficulty', desc: 'Some obviously wrong, some tricky' },
  { value: 'related_concepts', label: 'Related Concepts', desc: 'From nearby topics to test precision' },
];

interface QuickPreset {
  name: string;
  desc: string;
  icon: React.ElementType;
  apply: () => void;
}

function PromptBuilderContent() {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('content');
  
  // Basic settings
  const [subject, setSubject] = useState('');
  const [customTopic, setCustomTopic] = useState('');
  const [specificTopics, setSpecificTopics] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState('English');
  
  // Question types
  const [questionTypes, setQuestionTypes] = useState<QuestionTypeConfig[]>(ALL_QUESTION_TYPES);
  
  // New: Tone & Style
  const [tone, setTone] = useState('academic');
  const [questionStyles, setQuestionStyles] = useState<string[]>(['conceptual']);
  const [distractorStrategy, setDistractorStrategy] = useState('common_misconceptions');
  const [mcqOptionsCount, setMcqOptionsCount] = useState(4);
  const [includeMediaRefs, setIncludeMediaRefs] = useState(false);
  const [scenarioLength, setScenarioLength] = useState<'short' | 'medium' | 'long'>('medium');
  
  // New: Context & Source
  const [sourceContext, setSourceContext] = useState('');
  const [textbookRef, setTextbookRef] = useState('');
  const [curriculumStandard, setCurriculumStandard] = useState('');
  
  // New: Answer Preferences
  const [answerLength, setAnswerLength] = useState<'brief' | 'detailed'>('detailed');
  const [explanationStyle, setExplanationStyle] = useState<'step_by_step' | 'summary' | 'comparative'>('step_by_step');
  const [includeCommonMistakes, setIncludeCommonMistakes] = useState(true);
  const [includeReferences, setIncludeReferences] = useState(false);
  const [includeFormulas, setIncludeFormulas] = useState(false);
  const [useMathLatex, setUseMathLatex] = useState(false);
  const [useGraphQuestions, setUseGraphQuestions] = useState(false);
  const [useCodeSnippets, setUseCodeSnippets] = useState(false);
  
  // New: Accessibility & Inclusivity
  const [avoidCulturalBias, setAvoidCulturalBias] = useState(true);
  const [genderNeutral, setGenderNeutral] = useState(true);
  const [readabilityLevel, setReadabilityLevel] = useState<'simple' | 'standard' | 'advanced'>('standard');
  const [avoidNegativeQuestions, setAvoidNegativeQuestions] = useState(false);
  
  // New: Assessment Config
  const [passingScore, setPassingScore] = useState([70]);
  const [questionDistribution, setQuestionDistribution] = useState<'equal' | 'weighted_harder' | 'weighted_easier'>('equal');
  const [includeReviewSection, setIncludeReviewSection] = useState(false);
  const [numberOfSections, setNumberOfSections] = useState<'auto' | 'single' | 'by_topic'>('auto');
  
  // Existing advanced settings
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

  const toggleQuestionStyle = (style: string) => {
    setQuestionStyles(prev =>
      prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
    );
  };

  const enabledTypes = useMemo(() => questionTypes.filter(qt => qt.enabled), [questionTypes]);
  const totalQuestions = useMemo(() => enabledTypes.reduce((sum, qt) => sum + qt.count, 0), [enabledTypes]);

  const topic = subject === 'Custom Topic' ? customTopic : subject;

  // Quick presets
  const presets: QuickPreset[] = [
    {
      name: 'Quick Review',
      desc: '10 quick recall questions',
      icon: Zap,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['multiple_choice_single', 'true_false'].includes(qt.type),
          count: qt.type === 'multiple_choice_single' ? 5 : qt.type === 'true_false' ? 5 : qt.count
        })));
        setDifficulty('easy');
        setQuizMode('practice');
        setShowHints(true);
        setInstantFeedback(true);
        setBloomLevels(['remember', 'understand']);
        setTone('conversational');
      }
    },
    {
      name: 'Deep Assessment',
      desc: 'Comprehensive exam with varied types',
      icon: GraduationCap,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['multiple_choice_single', 'multiple_choice_multiple', 'short_answer', 'matching', 'fill_in_blank', 'ordering', 'multi_part'].includes(qt.type),
          count: qt.type === 'multi_part' ? 2 : qt.type === 'matching' ? 2 : 3
        })));
        setDifficulty('hard');
        setQuizMode('test');
        setShowHints(false);
        setInstantFeedback(false);
        setTimerEnabled(true);
        setTimerMinutes(60);
        setBloomLevels(['apply', 'analyze', 'evaluate', 'create']);
        setTone('academic');
        setQuestionStyles(['scenario', 'analytical']);
      }
    },
    {
      name: 'Vocabulary Builder',
      desc: 'Language-focused with word exercises',
      icon: BookOpen,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['fill_in_blank', 'word_bank', 'matching', 'error_identification', 'highlight_word'].includes(qt.type),
          count: 3
        })));
        setDifficulty('medium');
        setQuizMode('practice');
        setShowHints(true);
        setInstantFeedback(true);
        setBloomLevels(['remember', 'understand', 'apply']);
        setTone('conversational');
      }
    },
    {
      name: 'Interactive Fun',
      desc: 'Crosswords, ordering, and games',
      icon: Puzzle,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['crossword', 'ordering', 'matching', 'highlight_word', 'multiple_choice_image'].includes(qt.type),
          count: qt.type === 'crossword' ? 1 : 3
        })));
        setDifficulty('easy');
        setQuizMode('practice');
        setShowHints(true);
        setInstantFeedback(true);
        setTone('playful');
        setBloomLevels(['remember', 'understand', 'apply']);
      }
    },
    {
      name: 'Exam Simulator',
      desc: 'Timed test with no hints',
      icon: Timer,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['multiple_choice_single', 'multiple_choice_multiple', 'true_false', 'numeric', 'short_answer'].includes(qt.type),
          count: qt.type === 'multiple_choice_single' ? 10 : 5
        })));
        setDifficulty('hard');
        setQuizMode('test');
        setShowHints(false);
        setInstantFeedback(false);
        setTimerEnabled(true);
        setTimerMinutes(45);
        setBloomLevels(['apply', 'analyze', 'evaluate']);
        setTone('professional');
        setShuffleQuestions(true);
        setShuffleOptions(true);
      }
    },
    {
      name: 'Reading & Analysis',
      desc: 'Passage-based comprehension',
      icon: FileText,
      apply: () => {
        setQuestionTypes(ALL_QUESTION_TYPES.map(qt => ({
          ...qt,
          enabled: ['reading_comprehension', 'short_answer', 'highlight_word', 'error_identification'].includes(qt.type),
          count: qt.type === 'reading_comprehension' ? 2 : 3
        })));
        setDifficulty('medium');
        setQuizMode('practice');
        setBloomLevels(['understand', 'analyze', 'evaluate']);
        setTone('academic');
        setQuestionStyles(['analytical', 'conceptual']);
        setScenarioLength('long');
      }
    },
  ];

  const generatedPrompt = useMemo(() => {
    if (!topic) return '';

    const sectionInstructions = enabledTypes.map(qt => {
      const formatMap: Record<string, string> = {
        'multiple_choice_single': `- **${qt.label}** (${qt.count} questions): type "multiple_choice_single". Fields: options (array of ${mcqOptionsCount} strings), correctAnswer (string matching one option)${includeOptionFeedback ? ', optionFeedback (object mapping wrong options to explanations)' : ''}`,
        'multiple_choice_multiple': `- **${qt.label}** (${qt.count} questions): type "multiple_choice_multiple". Fields: options (array of ${mcqOptionsCount}+ strings), correctAnswers (array of correct strings)${includeOptionFeedback ? ', optionFeedback' : ''}`,
        'true_false': `- **${qt.label}** (${qt.count} questions): type "true_false". Fields: correctAnswer (boolean true/false)`,
        'numeric': `- **${qt.label}** (${qt.count} questions): type "numeric". Fields: correctAnswer (number), tolerance (number for acceptable range ±)`,
        'short_answer': `- **${qt.label}** (${qt.count} questions): type "short_answer". Fields: correctAnswers (array of acceptable strings), caseSensitive (boolean, usually false)`,
        'matching': `- **${qt.label}** (${qt.count} questions): type "matching". Fields: pairs (object mapping left items to right items, minimum 3 pairs)`,
        'fill_in_blank': `- **${qt.label}** (${qt.count} questions): type "fill_in_blank". Use _____ in question text. Fields: blanks (array of {options: string[], correctAnswer: string})`,
        'word_bank': `- **${qt.label}** (${qt.count} questions): type "word_bank". Use _____ in question text. Fields: blanks (array of {correctAnswer: string}), wordBank (array of all words including distractors)`,
        'ordering': `- **${qt.label}** (${qt.count} questions): type "ordering". Fields: items (shuffled array), correctOrder (correctly ordered array)`,
        'error_identification': `- **${qt.label}** (${qt.count} questions): type "error_identification". Fields: sentence (string with error), errorWord (the wrong word), correction (the right word)`,
        'reading_comprehension': `- **${qt.label}** (${qt.count} questions): type "reading_comprehension". Fields: passage (${scenarioLength === 'short' ? '100-200' : scenarioLength === 'long' ? '400-600' : '200-400'} word text), subQuestions (array of {id, question, options, correctAnswer, explanation, points})`,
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

    const toneDesc = TONES.find(t => t.value === tone);
    const styleDesc = questionStyles.length > 0
      ? `\n**Question Styles**: ${questionStyles.map(s => QUESTION_STYLES.find(qs => qs.value === s)?.label).join(', ')}`
      : '';

    const distractorDesc = DISTRACTOR_STRATEGIES.find(d => d.value === distractorStrategy);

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

    const contextSection = sourceContext
      ? `\n**Source Material/Context**:\n${sourceContext}`
      : '';

    const textbookSection = textbookRef
      ? `\n**Textbook/Reference**: ${textbookRef}`
      : '';

    const curriculumSection = curriculumStandard
      ? `\n**Curriculum Standard**: ${curriculumStandard}`
      : '';

    const additionalSection = additionalInstructions
      ? `\n**Additional Instructions**:\n${additionalInstructions}`
      : '';

    const langNote = language !== 'English'
      ? `\n**IMPORTANT**: Generate ALL question text, options, hints, and explanations in **${language}**. Only the JSON keys must remain in English.`
      : '';

    const accessibilityRules: string[] = [];
    if (avoidCulturalBias) accessibilityRules.push('Avoid culturally biased references or assumptions');
    if (genderNeutral) accessibilityRules.push('Use gender-neutral language throughout');
    if (avoidNegativeQuestions) accessibilityRules.push('Avoid negative phrasing (e.g., "Which is NOT...")');
    if (readabilityLevel === 'simple') accessibilityRules.push('Use simple vocabulary and short sentences for accessibility');
    if (readabilityLevel === 'advanced') accessibilityRules.push('Use advanced vocabulary appropriate for expert-level learners');

    const accessibilitySection = accessibilityRules.length > 0
      ? `\n\n## Accessibility & Inclusivity\n${accessibilityRules.map((r, i) => `${i + 1}. ${r}`).join('\n')}`
      : '';

    const distributionNote = questionDistribution === 'weighted_harder'
      ? '\n- Weight question distribution: more hard questions than easy ones'
      : questionDistribution === 'weighted_easier'
      ? '\n- Weight question distribution: more easy questions, gradually increasing difficulty'
      : '';

    const explanationNote = explanationStyle === 'step_by_step'
      ? 'Explanations should be step-by-step, walking through the reasoning.'
      : explanationStyle === 'comparative'
      ? 'Explanations should compare the correct answer with common wrong answers.'
      : 'Explanations should be concise summaries of why the answer is correct.';

    return `Generate a complete JSON quiz for the JsonQuizzz platform.

**Subject**: ${topic}${specificTopics ? `\n**Specific Topics/Chapters**: ${specificTopics}` : ''}
**Grade Level**: ${gradeLevel || 'General'}
**Difficulty**: ${difficulty}
**Language**: ${language}${langNote}
**Tone**: ${toneDesc?.label} — ${toneDesc?.desc}${bloomDesc}${styleDesc}${objectivesSection}${contextSection}${textbookSection}${curriculumSection}
**Total Questions**: ${totalQuestions} across ${enabledTypes.length} section(s)
**Points per Question**: ${pointsPerQuestion[0]}
**Distractor Strategy**: ${distractorDesc?.label} — ${distractorDesc?.desc}${distributionNote}

## Question Types & Formats

Create one section per question type with the following:

${sectionInstructions}

## Requirements

1. Mode must be "${quizMode}"${timerConfig}
2. Every question MUST have: id (unique string), question, ${includeExplanations ? 'explanation, ' : ''}${showHints ? 'hint, ' : ''}points (${pointsPerQuestion[0]})
${includeOptionFeedback ? '3. For MCQ types, include optionFeedback explaining why wrong answers are incorrect\n' : ''}4. Make questions progressively harder within each section
5. Ensure all correct answers are unambiguous and factually accurate
6. Use real-world examples and scenarios when possible
7. For matching/ordering, include enough items to be challenging but fair
8. ${explanationNote}${includeCommonMistakes ? '\n9. In explanations, mention common mistakes students make' : ''}${includeReferences ? '\n10. Include source references or page numbers in explanations where applicable' : ''}${includeFormulas ? '\n11. Include relevant formulas or equations in hints where applicable' : ''}${useMathLatex ? '\n12. **MATH RENDERING**: Wrap ALL mathematical expressions in LaTeX delimiters. Use $...$ for inline math (e.g. $x^2 + y^2 = z^2$) and $$...$$ for block/display math (e.g. $$\\\\int_0^1 x^2 dx$$). Use LaTeX commands: \\\\frac{a}{b} for fractions, \\\\sqrt{x} for roots, \\\\sum, \\\\int, \\\\lim, \\\\alpha, \\\\beta, \\\\infty, \\\\neq, \\\\le, \\\\ge, \\\\begin{bmatrix}...\\\\end{bmatrix} for matrices. Apply this to question text, options, hints, and explanations.' : ''}${useGraphQuestions ? '\n13. **GRAPH QUESTIONS**: Include one or more sections with "type": "graph_question". Each question MUST have a "graph" object: { "functions": ["x^2", "2*x+1"], "xMin": -10, "xMax": 10, "yMin": -10, "yMax": 10, "showGrid": true, "showAxes": true }. Use function-plot SYNTAX (NOT LaTeX) for the functions array: plain math like x^2, sin(x), cos(x), tan(x), sqrt(x), exp(x), log(x), abs(x), 1/x, with * for multiplication (e.g. "2*x", "sin(2*x)"). Choose xMin/xMax/yMin/yMax appropriate for each function (trig: x in [-2*pi, 2*pi]). Provide options, correctAnswer matching one option exactly, optionFeedback, and an explanation. You may still use $...$ LaTeX inside the question/options/explanation strings.' : ''}${useCodeSnippets ? '\n14. **CODE SNIPPETS**: When questions involve programming, embed code in fenced markdown blocks inside JSON strings. Use triple backticks with the language identifier on the first line, then the code, then closing triple backticks. **CRITICAL — LINE BREAKS**: Inside code blocks (and anywhere a newline is needed), use the literal token `<<NL>>` instead of `\\n` to represent a new line. The renderer converts `<<NL>>` to real newlines. This avoids JSON-escaping bugs that collapse code onto a single line. Example: "question": "What does this print?<<NL>>```python<<NL>>def greet(name):<<NL>>    print(f\\"Hello, {name}\\")<<NL>>greet(\\"World\\")<<NL>>```". For inline references to identifiers, wrap in single backticks: "the variable `x`". Supported languages: python, javascript, typescript, jsx, tsx, java, c, cpp, csharp, go, rust, ruby, php, swift, kotlin, sql, bash, shell, html, css, json, yaml, markdown, plaintext. Preserve indentation exactly (use spaces). The token `<<NL>>` is safe — it does not conflict with any programming language syntax.\n14a. **CODE IN ANSWER OPTIONS**: For multiple_choice_single, multiple_choice_multiple, matching pairs, and image_choice alt text, EACH OPTION STRING may itself be a fenced code block. Example: "options": ["```python<<NL>>x = [i*2 for i in range(3)]<<NL>>```", "```python<<NL>>x = list(range(0, 6, 2))<<NL>>```"]. The correctAnswer (or correctAnswers entries) MUST match one option string EXACTLY — including the triple backticks, language tag, and <<NL>> tokens. Use this whenever the choice ITSELF is a code snippet (e.g. "Which snippet produces X?", "Which line contains the bug?").\n14b. **CODE IN ORDERING / DRAG-AND-DROP**: For "ordering" type, each entry in `items` and `correctOrder` may be a fenced code block representing one line/statement of a program. Use this for "arrange these lines into a working program" or "order these SQL clauses". Example: "items": ["```python<<NL>>def add(a, b):<<NL>>```", "```python<<NL>>    return a + b<<NL>>```", "```python<<NL>>print(add(2, 3))<<NL>>```"]. Entries in `correctOrder` must match entries in `items` EXACTLY (including backticks and <<NL>>).\n14c. **PROGRAM OUTPUT RENDERING**: To display the OUTPUT/result of a program (terminal output, printed values, console log), use the special language id `output` (alias: `console` or `stdout`). The renderer styles these as a green-on-black terminal panel — visually distinct from source code. Example: "explanation": "The program prints:<<NL>>```output<<NL>>Hello, World<<NL>>42<<NL>>```". Use this in question prompts ("Given this output: ```output...```, what was the input?"), in answer options (when the choice is an expected output), and in explanations to show the result of running the code.' : ''}${includeMediaRefs ? `\n${(useCodeSnippets ? 1 : 0) + (useGraphQuestions ? 1 : 0) + (useMathLatex ? 1 : 0) + 12}. Include imageUrl placeholders (use descriptive URLs like "https://example.com/diagram-of-[topic].png") for visual questions` : ''}${additionalSection}${accessibilitySection}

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
      pointsPerQuestion, bloomLevels, learningObjectives, additionalInstructions,
      tone, questionStyles, distractorStrategy, mcqOptionsCount, includeMediaRefs,
      scenarioLength, sourceContext, textbookRef, curriculumStandard, answerLength,
      explanationStyle, includeCommonMistakes, includeReferences, includeFormulas, useMathLatex,
      useGraphQuestions, useCodeSnippets,
      avoidCulturalBias, genderNeutral, readabilityLevel, avoidNegativeQuestions,
      questionDistribution]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setSubject('');
    setCustomTopic('');
    setSpecificTopics('');
    setGradeLevel('');
    setDifficulty('medium');
    setLanguage('English');
    setQuestionTypes(ALL_QUESTION_TYPES);
    setTone('academic');
    setQuestionStyles(['conceptual']);
    setDistractorStrategy('common_misconceptions');
    setMcqOptionsCount(4);
    setIncludeMediaRefs(false);
    setScenarioLength('medium');
    setSourceContext('');
    setTextbookRef('');
    setCurriculumStandard('');
    setAnswerLength('detailed');
    setExplanationStyle('step_by_step');
    setIncludeCommonMistakes(true);
    setIncludeReferences(false);
    setIncludeFormulas(false);
    setUseMathLatex(false);
    setUseGraphQuestions(false);
    setUseCodeSnippets(false);
    setAvoidCulturalBias(true);
    setGenderNeutral(true);
    setReadabilityLevel('standard');
    setAvoidNegativeQuestions(false);
    setPassingScore([70]);
    setQuestionDistribution('equal');
    setIncludeReviewSection(false);
    setNumberOfSections('auto');
    setQuizMode('practice');
    setTimerEnabled(false);
    setTimerMinutes(30);
    setShuffleQuestions(false);
    setShuffleOptions(false);
    setShowHints(true);
    setInstantFeedback(true);
    setPartialCredit(true);
    setBloomLevels(['remember', 'understand', 'apply']);
    setIncludeExplanations(true);
    setIncludeOptionFeedback(true);
    setPointsPerQuestion([10]);
    setLearningObjectives('');
    setAdditionalInstructions('');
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
          <div className="max-w-6xl mx-auto px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between mb-2">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/prompt-templates">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Templates
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Reset All
                </Button>
                <DarkModeToggle />
              </div>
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
              <Badge variant="secondary" className="ml-auto text-xs">
                {totalQuestions} questions
              </Badge>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-4 sm:py-6">
          {/* Quick Presets */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Quick Presets
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {presets.map(preset => (
                <button
                  key={preset.name}
                  onClick={preset.apply}
                  className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors text-left group"
                >
                  <preset.icon className="h-4 w-4 text-primary mb-1.5 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-medium">{preset.name}</p>
                  <p className="text-[10px] text-muted-foreground">{preset.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr,1fr] gap-6">
            {/* Left: Configuration */}
            <div className="space-y-4 sm:space-y-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
                  <TabsTrigger value="style" className="text-xs">Style</TabsTrigger>
                  <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
                  <TabsTrigger value="advanced" className="text-xs">Advanced</TabsTrigger>
                </TabsList>

                {/* TAB: Content */}
                <TabsContent value="content" className="space-y-4">
                  {/* Subject & Topic */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-primary" />
                        Subject & Topic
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

                  {/* Question Types */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Layers className="h-4 w-4 text-primary" />
                        Question Types
                        <Badge variant="secondary" className="ml-auto">{totalQuestions} total</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1.5">
                        {questionTypes.map(qt => (
                          <div key={qt.type} className={`flex items-center gap-3 py-1.5 px-2 rounded-md transition-colors ${qt.enabled ? 'bg-accent/30' : ''}`}>
                            <Checkbox
                              checked={qt.enabled}
                              onCheckedChange={() => toggleQuestionType(qt.type)}
                            />
                            <qt.icon className={`h-3.5 w-3.5 ${qt.enabled ? 'text-primary' : 'text-muted-foreground'}`} />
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

                  {/* Source Context */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Source Context (Optional)
                      </CardTitle>
                      <CardDescription className="text-xs">Provide source material for more targeted questions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Label>Source Material / Notes</Label>
                        <Textarea
                          placeholder="Paste lecture notes, textbook excerpts, or key concepts you want the quiz to cover..."
                          value={sourceContext}
                          onChange={e => setSourceContext(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-xs">Textbook / Reference</Label>
                          <Input
                            placeholder="e.g., Campbell Biology Ch.10"
                            value={textbookRef}
                            onChange={e => setTextbookRef(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Curriculum Standard</Label>
                          <Input
                            placeholder="e.g., NGSS HS-LS1-2"
                            value={curriculumStandard}
                            onChange={e => setCurriculumStandard(e.target.value)}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* TAB: Style */}
                <TabsContent value="style" className="space-y-4">
                  {/* Tone */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Palette className="h-4 w-4 text-primary" />
                        Tone & Voice
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {TONES.map(t => (
                          <button
                            key={t.value}
                            onClick={() => setTone(t.value)}
                            className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                              tone === t.value
                                ? 'bg-primary/10 border-primary text-primary ring-1 ring-primary/20'
                                : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                            }`}
                          >
                            <p className="font-medium">{t.label}</p>
                            <p className="text-[10px] opacity-70 mt-0.5">{t.desc}</p>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Question Styles */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        Question Styles
                      </CardTitle>
                      <CardDescription className="text-xs">Select one or more question approaches</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {QUESTION_STYLES.map(s => (
                          <button
                            key={s.value}
                            onClick={() => toggleQuestionStyle(s.value)}
                            className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                              questionStyles.includes(s.value)
                                ? 'bg-primary/10 border-primary text-primary ring-1 ring-primary/20'
                                : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                            }`}
                          >
                            <p className="font-medium">{s.label}</p>
                            <p className="text-[10px] opacity-70 mt-0.5">{s.desc}</p>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Distractor Strategy */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary" />
                        Wrong Answer Strategy
                      </CardTitle>
                      <CardDescription className="text-xs">How should incorrect options be crafted?</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-2">
                        {DISTRACTOR_STRATEGIES.map(d => (
                          <button
                            key={d.value}
                            onClick={() => setDistractorStrategy(d.value)}
                            className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                              distractorStrategy === d.value
                                ? 'bg-primary/10 border-primary text-primary ring-1 ring-primary/20'
                                : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                            }`}
                          >
                            <p className="font-medium">{d.label}</p>
                            <p className="text-[10px] opacity-70 mt-0.5">{d.desc}</p>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* MCQ & Passage Config */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Settings2 className="h-4 w-4 text-primary" />
                        Format Options
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs">MCQ Options Count</Label>
                        <div className="flex items-center gap-3">
                          {[3, 4, 5, 6].map(n => (
                            <button
                              key={n}
                              onClick={() => setMcqOptionsCount(n)}
                              className={`w-10 h-10 rounded-lg border font-medium text-sm transition-all ${
                                mcqOptionsCount === n
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Passage/Scenario Length</Label>
                        <div className="flex gap-2">
                          {(['short', 'medium', 'long'] as const).map(l => (
                            <button
                              key={l}
                              onClick={() => setScenarioLength(l)}
                              className={`px-4 py-2 rounded-lg border text-xs font-medium capitalize transition-all ${
                                scenarioLength === l
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                              }`}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Include Image/Media Placeholders</Label>
                        <Switch checked={includeMediaRefs} onCheckedChange={setIncludeMediaRefs} />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* TAB: Settings */}
                <TabsContent value="settings" className="space-y-4">
                  {/* Bloom's Taxonomy */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Brain className="h-4 w-4 text-primary" />
                        Bloom's Taxonomy
                      </CardTitle>
                      <CardDescription className="text-xs">Target cognitive complexity levels</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {BLOOM_LEVELS.map(level => (
                          <button
                            key={level.value}
                            onClick={() => toggleBloom(level.value)}
                            className={`p-2.5 rounded-lg border text-left transition-all text-xs ${
                              bloomLevels.includes(level.value)
                                ? `${level.color} ring-1 ring-current/20`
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

                  {/* Quiz Mode & Timer */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Settings2 className="h-4 w-4 text-primary" />
                        Quiz Configuration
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

                      <div className="space-y-2">
                        <Label className="text-xs">Question Distribution</Label>
                        <Select value={questionDistribution} onValueChange={(v: typeof questionDistribution) => setQuestionDistribution(v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="equal">Equal difficulty spread</SelectItem>
                            <SelectItem value="weighted_easier">Start easy, get harder</SelectItem>
                            <SelectItem value="weighted_harder">Mostly challenging</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Show Hints', state: showHints, setter: setShowHints },
                          { label: 'Instant Feedback', state: instantFeedback, setter: setInstantFeedback },
                          { label: 'Partial Credit', state: partialCredit, setter: setPartialCredit },
                          { label: 'Shuffle Questions', state: shuffleQuestions, setter: setShuffleQuestions },
                          { label: 'Shuffle Options', state: shuffleOptions, setter: setShuffleOptions },
                          { label: 'Explanations', state: includeExplanations, setter: setIncludeExplanations },
                          { label: 'Option Feedback', state: includeOptionFeedback, setter: setIncludeOptionFeedback },
                        ].map(({ label, state, setter }) => (
                          <div key={label} className="flex items-center justify-between">
                            <Label className="text-xs">{label}</Label>
                            <Switch checked={state} onCheckedChange={setter} />
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* TAB: Advanced */}
                <TabsContent value="advanced" className="space-y-4">
                  {/* Explanation Preferences */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-primary" />
                        Explanation Preferences
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs">Explanation Style</Label>
                        <Select value={explanationStyle} onValueChange={(v: typeof explanationStyle) => setExplanationStyle(v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="step_by_step">Step-by-Step Reasoning</SelectItem>
                            <SelectItem value="summary">Concise Summary</SelectItem>
                            <SelectItem value="comparative">Compare with Wrong Answers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Include Common Mistakes</Label>
                          <Switch checked={includeCommonMistakes} onCheckedChange={setIncludeCommonMistakes} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Include Source References</Label>
                          <Switch checked={includeReferences} onCheckedChange={setIncludeReferences} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Include Formulas in Hints</Label>
                          <Switch checked={includeFormulas} onCheckedChange={setIncludeFormulas} />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-xs">Use Math/LaTeX Rendering</Label>
                            <p className="text-[10px] text-muted-foreground">Wrap expressions in $...$ or $$...$$</p>
                          </div>
                          <Switch checked={useMathLatex} onCheckedChange={setUseMathLatex} />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-xs">Include Graph Questions</Label>
                            <p className="text-[10px] text-muted-foreground">Interactive plotted functions (function-plot syntax)</p>
                          </div>
                          <Switch checked={useGraphQuestions} onCheckedChange={setUseGraphQuestions} />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label className="text-xs">Include Code Snippets</Label>
                            <p className="text-[10px] text-muted-foreground">Syntax-highlighted code in ```lang ... ``` blocks — works in questions, options, and ordering items. Use <code className="px-1 rounded bg-muted">{'<<NL>>'}</code> for line breaks and ```output for program output.</p>
                          </div>
                          <Switch checked={useCodeSnippets} onCheckedChange={setUseCodeSnippets} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Accessibility & Inclusivity */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        Accessibility & Inclusivity
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Avoid Cultural Bias</Label>
                          <Switch checked={avoidCulturalBias} onCheckedChange={setAvoidCulturalBias} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Gender-Neutral Language</Label>
                          <Switch checked={genderNeutral} onCheckedChange={setGenderNeutral} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Avoid Negative Phrasing</Label>
                          <Switch checked={avoidNegativeQuestions} onCheckedChange={setAvoidNegativeQuestions} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Readability Level</Label>
                        <div className="flex gap-2">
                          {(['simple', 'standard', 'advanced'] as const).map(l => (
                            <button
                              key={l}
                              onClick={() => setReadabilityLevel(l)}
                              className={`px-4 py-2 rounded-lg border text-xs font-medium capitalize transition-all flex-1 ${
                                readabilityLevel === l
                                  ? 'bg-primary text-primary-foreground border-primary'
                                  : 'bg-card border-border text-muted-foreground hover:bg-accent/50'
                              }`}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Learning Goals */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-primary" />
                        Learning Goals (Optional)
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
                </TabsContent>
              </Tabs>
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
                      ? `${totalQuestions} questions · ${enabledTypes.length} sections · ${difficulty} · ${TONES.find(t => t.value === tone)?.label}`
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
                      <p className="text-xs mt-1 opacity-60">or try a Quick Preset above</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Where to Use This Prompt */}
              <Card className="border-accent">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Globe className="h-4 w-4 text-primary" />
                    Where to Paste This Prompt
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Copy the prompt above and use it with any of these AI tools
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* NotebookLM - Featured */}
                  <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Brain className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">Google NotebookLM</p>
                        <p className="text-[10px] text-muted-foreground">⭐ Recommended — Best for source-based quizzes</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Upload your lecture notes, textbooks, or slides as sources, then paste this prompt to generate quizzes grounded in your actual materials.
                    </p>
                    <a
                      href="https://notebooklm.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                    >
                      Open NotebookLM →
                    </a>
                  </div>

                  {/* Other AI Tools */}
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { name: 'ChatGPT (GPT-4o)', url: 'https://chat.openai.com/', desc: 'Great all-rounder for quiz generation' },
                      { name: 'Google Gemini', url: 'https://gemini.google.com/', desc: 'Fast and free, good for simple quizzes' },
                      { name: 'Claude', url: 'https://claude.ai/', desc: 'Excellent for detailed explanations' },
                      { name: 'Perplexity', url: 'https://www.perplexity.ai/', desc: 'Good for fact-checked, sourced quizzes' },
                    ].map(tool => (
                      <a
                        key={tool.name}
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-lg border border-border bg-card p-2.5 hover:bg-accent/50 transition-colors"
                      >
                        <div className="h-6 w-6 rounded bg-muted flex items-center justify-center">
                          <Sparkles className="h-3 w-3 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{tool.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{tool.desc}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* NotebookLM Tutorial */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    How to Use NotebookLM with JsonQuizzz
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Step-by-step guide to generate quizzes from your study materials
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-0">
                  {[
                    {
                      step: 1,
                      title: 'Open NotebookLM',
                      desc: 'Go to notebooklm.google.com and sign in with your Google account. It\'s completely free.',
                    },
                    {
                      step: 2,
                      title: 'Create a Notebook',
                      desc: 'Click "New Notebook" and give it a name related to your subject (e.g., "Biology Chapter 5").',
                    },
                    {
                      step: 3,
                      title: 'Upload Your Sources',
                      desc: 'Add your study materials — PDFs, Google Docs, slides, websites, or YouTube links. NotebookLM will analyze them.',
                    },
                    {
                      step: 4,
                      title: 'Paste the Generated Prompt',
                      desc: 'In the chat area at the bottom, paste the prompt you copied from this builder. NotebookLM will create quiz questions based on YOUR uploaded materials.',
                    },
                    {
                      step: 5,
                      title: 'Copy the JSON Output',
                      desc: 'NotebookLM will return a JSON quiz. Select all the JSON text and copy it (Ctrl+C / Cmd+C).',
                    },
                    {
                      step: 6,
                      title: 'Load in JsonQuizzz',
                      desc: 'Go back to the JsonQuizzz home page, paste the JSON into the input area, and click "Load Quiz" to start practicing!',
                    },
                  ].map((item, i) => (
                    <div key={item.step} className="flex gap-3 py-3 border-b border-border/50 last:border-0">
                      <div className="flex-shrink-0 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                        {item.step}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}

                  <div className="mt-4 rounded-lg bg-accent/50 p-3 space-y-2">
                    <p className="text-xs font-medium flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-primary" />
                      Pro Tips
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1.5 ml-5 list-disc">
                      <li>Upload multiple sources for more comprehensive quizzes</li>
                      <li>Use the "Source Context" field in the Content tab to tell the AI which chapters to focus on</li>
                      <li>NotebookLM citations help verify that quiz answers are correct</li>
                      <li>If the JSON has errors, ask NotebookLM to "fix the JSON format" in a follow-up message</li>
                      <li>You can also ask NotebookLM to generate audio overviews of your sources for extra study</li>
                    </ul>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border/50">
                    <a
                      href="https://notebooklm.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      <Brain className="h-4 w-4" />
                      Open Google NotebookLM
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Stats summary */}
              {generatedPrompt && (
                <Card>
                  <CardContent className="py-4">
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-lg font-bold text-primary">{totalQuestions}</p>
                        <p className="text-[10px] text-muted-foreground">Questions</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-primary">{enabledTypes.length}</p>
                        <p className="text-[10px] text-muted-foreground">Sections</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-primary">{totalQuestions * pointsPerQuestion[0]}</p>
                        <p className="text-[10px] text-muted-foreground">Total Points</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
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
