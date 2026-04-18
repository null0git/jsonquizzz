import type { Quiz, Section, QuestionType } from '@/types/quiz';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const VALID_QUESTION_TYPES: QuestionType[] = [
  'multiple_choice_single',
  'multiple_choice_multiple',
  'multiple_choice_image',
  'true_false',
  'numeric',
  'short_answer',
  'matching',
  'fill_in_blank',
  'word_bank',
  'ordering',
  'error_identification',
  'reading_comprehension',
  'highlight_word',
  'audio',
  'picture',
  'crossword',
  'multi_part',
  'video',
  'graph_question'
];

function validateGraphQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;

  if (!Array.isArray(q.options) || q.options.length === 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'options' array`);
  }
  if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'correctAnswer' field`);
  }
  if (Array.isArray(q.options) && !q.options.includes(q.correctAnswer)) {
    errors.push(`Question ${index + 1}: 'correctAnswer' must exist in 'options'`);
  }
  const graph = q.graph as Record<string, unknown> | undefined;
  if (!graph || typeof graph !== 'object') {
    errors.push(`Question ${index + 1}: Missing 'graph' configuration object`);
  } else if (!Array.isArray(graph.functions) || graph.functions.length === 0) {
    errors.push(`Question ${index + 1}: 'graph.functions' must be a non-empty array of math expressions`);
  }
  return errors;
}

function validateBaseQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!q.id || typeof q.id !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'id' field`);
  }
  if (!q.question || typeof q.question !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'question' field`);
  }
  if (!q.explanation || typeof q.explanation !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'explanation' field`);
  }
  if (typeof q.points !== 'number' || q.points < 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'points' field`);
  }
  
  return errors;
}

function validateMultipleChoiceQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.options) || q.options.length === 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'options' array`);
  }
  if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'correctAnswer' field`);
  }
  if (Array.isArray(q.options) && !q.options.includes(q.correctAnswer)) {
    errors.push(`Question ${index + 1}: 'correctAnswer' must exist in 'options'`);
  }
  
  return errors;
}

function validateMultipleSelectQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.options) || q.options.length === 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'options' array`);
  }
  if (!Array.isArray(q.correctAnswers) || q.correctAnswers.length === 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'correctAnswers' array`);
  }
  
  return errors;
}

function validateTrueFalseQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (typeof q.correctAnswer !== 'boolean') {
    errors.push(`Question ${index + 1}: 'correctAnswer' must be a boolean`);
  }
  
  return errors;
}

function validateNumericQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (typeof q.correctAnswer !== 'number') {
    errors.push(`Question ${index + 1}: 'correctAnswer' must be a number`);
  }
  if (typeof q.tolerance !== 'number' || q.tolerance < 0) {
    errors.push(`Question ${index + 1}: 'tolerance' must be a non-negative number`);
  }
  
  return errors;
}

function validateShortAnswerQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.correctAnswers) || q.correctAnswers.length === 0) {
    errors.push(`Question ${index + 1}: 'correctAnswers' must be a non-empty array`);
  }
  if (typeof q.caseSensitive !== 'boolean') {
    errors.push(`Question ${index + 1}: 'caseSensitive' must be a boolean`);
  }
  
  return errors;
}

function validateMatchingQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!q.pairs || typeof q.pairs !== 'object' || Array.isArray(q.pairs)) {
    errors.push(`Question ${index + 1}: 'pairs' must be an object`);
  } else {
    const pairs = q.pairs as Record<string, unknown>;
    const keys = Object.keys(pairs);
    if (keys.length < 2) {
      errors.push(`Question ${index + 1}: 'pairs' must have at least 2 items`);
    }
  }
  
  return errors;
}

function validateFillInBlankQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.blanks) || q.blanks.length === 0) {
    errors.push(`Question ${index + 1}: 'blanks' must be a non-empty array`);
  }
  
  return errors;
}

function validateWordBankQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.blanks) || q.blanks.length === 0) {
    errors.push(`Question ${index + 1}: 'blanks' must be a non-empty array`);
  }
  if (!Array.isArray(q.wordBank) || q.wordBank.length === 0) {
    errors.push(`Question ${index + 1}: 'wordBank' must be a non-empty array`);
  }
  
  return errors;
}

function validateOrderingQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.items) || q.items.length === 0) {
    errors.push(`Question ${index + 1}: 'items' must be a non-empty array`);
  }
  if (!Array.isArray(q.correctOrder) || q.correctOrder.length === 0) {
    errors.push(`Question ${index + 1}: 'correctOrder' must be a non-empty array`);
  }
  
  return errors;
}

function validateErrorIdentificationQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!q.sentence || typeof q.sentence !== 'string') {
    errors.push(`Question ${index + 1}: 'sentence' must be a string`);
  }
  if (!q.errorWord || typeof q.errorWord !== 'string') {
    errors.push(`Question ${index + 1}: 'errorWord' must be a string`);
  }
  if (!q.correction || typeof q.correction !== 'string') {
    errors.push(`Question ${index + 1}: 'correction' must be a string`);
  }
  
  return errors;
}

function validateReadingComprehensionQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!q.passage || typeof q.passage !== 'string') {
    errors.push(`Question ${index + 1}: 'passage' must be a string`);
  }
  if (!Array.isArray(q.subQuestions) || q.subQuestions.length === 0) {
    errors.push(`Question ${index + 1}: 'subQuestions' must be a non-empty array`);
  }
  
  return errors;
}

function validateHighlightWordQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.words) || q.words.length === 0) {
    errors.push(`Question ${index + 1}: 'words' must be a non-empty array`);
  }
  if (!Array.isArray(q.correctWords) || q.correctWords.length === 0) {
    errors.push(`Question ${index + 1}: 'correctWords' must be a non-empty array`);
  }
  
  return errors;
}

function validateMediaQuestion(question: unknown, index: number, type: 'audio' | 'picture' | 'video'): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  const urlField = type === 'audio' ? 'audioUrl' : type === 'picture' ? 'imageUrl' : 'videoUrl';
  if (!q[urlField] || typeof q[urlField] !== 'string') {
    errors.push(`Question ${index + 1}: '${urlField}' must be a string`);
  }
  if (!Array.isArray(q.options) || q.options.length === 0) {
    errors.push(`Question ${index + 1}: 'options' must be a non-empty array`);
  }
  if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
    errors.push(`Question ${index + 1}: 'correctAnswer' must be a string`);
  }
  
  return errors;
}

function validateMultiPartQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.subQuestions) || q.subQuestions.length === 0) {
    errors.push(`Question ${index + 1}: 'subQuestions' must be a non-empty array`);
  }
  
  return errors;
}

function validateImageChoiceQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (!Array.isArray(q.options) || q.options.length === 0) {
    errors.push(`Question ${index + 1}: Missing or invalid 'options' array`);
  } else {
    (q.options as unknown[]).forEach((opt, optIdx) => {
      const option = opt as Record<string, unknown>;
      if (!option.id || typeof option.id !== 'string') {
        errors.push(`Question ${index + 1}, Option ${optIdx + 1}: Missing or invalid 'id'`);
      }
      if (!option.imageUrl || typeof option.imageUrl !== 'string') {
        errors.push(`Question ${index + 1}, Option ${optIdx + 1}: Missing or invalid 'imageUrl'`);
      }
      if (!option.altText || typeof option.altText !== 'string') {
        errors.push(`Question ${index + 1}, Option ${optIdx + 1}: Missing or invalid 'altText'`);
      }
    });
  }
  if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
    errors.push(`Question ${index + 1}: Missing or invalid 'correctAnswer' field`);
  }
  
  return errors;
}

function validateCrosswordQuestion(question: unknown, index: number): string[] {
  const errors: string[] = [];
  const q = question as Record<string, unknown>;
  
  if (typeof q.gridSize !== 'number' || q.gridSize < 3) {
    errors.push(`Question ${index + 1}: 'gridSize' must be a number >= 3`);
  }
  if (!Array.isArray(q.clues) || q.clues.length === 0) {
    errors.push(`Question ${index + 1}: 'clues' must be a non-empty array`);
  }
  
  return errors;
}

function validateQuestion(question: unknown, sectionType: QuestionType, index: number): string[] {
  const errors = validateBaseQuestion(question, index);
  
  switch (sectionType) {
    case 'multiple_choice_single':
      errors.push(...validateMultipleChoiceQuestion(question, index));
      break;
    case 'multiple_choice_multiple':
      errors.push(...validateMultipleSelectQuestion(question, index));
      break;
    case 'multiple_choice_image':
      errors.push(...validateImageChoiceQuestion(question, index));
      break;
    case 'true_false':
      errors.push(...validateTrueFalseQuestion(question, index));
      break;
    case 'numeric':
      errors.push(...validateNumericQuestion(question, index));
      break;
    case 'short_answer':
      errors.push(...validateShortAnswerQuestion(question, index));
      break;
    case 'matching':
      errors.push(...validateMatchingQuestion(question, index));
      break;
    case 'fill_in_blank':
      errors.push(...validateFillInBlankQuestion(question, index));
      break;
    case 'word_bank':
      errors.push(...validateWordBankQuestion(question, index));
      break;
    case 'ordering':
      errors.push(...validateOrderingQuestion(question, index));
      break;
    case 'error_identification':
      errors.push(...validateErrorIdentificationQuestion(question, index));
      break;
    case 'reading_comprehension':
      errors.push(...validateReadingComprehensionQuestion(question, index));
      break;
    case 'highlight_word':
      errors.push(...validateHighlightWordQuestion(question, index));
      break;
    case 'audio':
      errors.push(...validateMediaQuestion(question, index, 'audio'));
      break;
    case 'picture':
      errors.push(...validateMediaQuestion(question, index, 'picture'));
      break;
    case 'video':
      errors.push(...validateMediaQuestion(question, index, 'video'));
      break;
    case 'multi_part':
      errors.push(...validateMultiPartQuestion(question, index));
      break;
    case 'crossword':
      errors.push(...validateCrosswordQuestion(question, index));
      break;
    case 'graph_question':
      errors.push(...validateGraphQuestion(question, index));
      break;
  }
  
  return errors;
}

function validateSection(section: unknown, sectionIndex: number): string[] {
  const errors: string[] = [];
  const s = section as Record<string, unknown>;
  
  if (!s.type || !VALID_QUESTION_TYPES.includes(s.type as QuestionType)) {
    errors.push(`Section ${sectionIndex + 1}: Invalid or missing 'type'. Must be one of: ${VALID_QUESTION_TYPES.join(', ')}`);
    return errors;
  }
  
  if (!s.title || typeof s.title !== 'string') {
    errors.push(`Section ${sectionIndex + 1}: Missing or invalid 'title' field`);
  }
  
  if (!Array.isArray(s.questions) || s.questions.length === 0) {
    errors.push(`Section ${sectionIndex + 1}: 'questions' must be a non-empty array`);
    return errors;
  }
  
  const sectionType = s.type as QuestionType;
  (s.questions as unknown[]).forEach((q, qIndex) => {
    errors.push(...validateQuestion(q, sectionType, qIndex));
  });
  
  return errors;
}

export function validateQuizJson(jsonString: string): ValidationResult {
  const errors: string[] = [];
  
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return { isValid: false, errors: ['Invalid JSON format. Please check your syntax.'] };
  }
  
  const quiz = parsed as Record<string, unknown>;
  
  if (!quiz.quizId || typeof quiz.quizId !== 'string') {
    errors.push("Missing or invalid 'quizId' field");
  }
  
  if (!quiz.title || typeof quiz.title !== 'string') {
    errors.push("Missing or invalid 'title' field");
  }
  
  // Allow both 'practice' and 'test' modes
  if (quiz.mode !== 'practice' && quiz.mode !== 'test') {
    errors.push("'mode' must be 'practice' or 'test'");
  }
  
  if (!Array.isArray(quiz.sections) || quiz.sections.length === 0) {
    errors.push("'sections' must be a non-empty array");
    return { isValid: false, errors };
  }
  
  (quiz.sections as unknown[]).forEach((section, index) => {
    errors.push(...validateSection(section, index));
  });
  
  return { isValid: errors.length === 0, errors };
}

export function parseQuiz(jsonString: string): Quiz {
  const parsed = JSON.parse(jsonString);
  
  // Add type to each question based on section type
  const quiz: Quiz = {
    ...parsed,
    sections: parsed.sections.map((section: { type: QuestionType; title: string; questions: unknown[] }) => ({
      ...section,
      questions: section.questions.map((q) => ({
        ...(q as object),
        type: section.type
      }))
    }))
  };
  
  return quiz;
}
