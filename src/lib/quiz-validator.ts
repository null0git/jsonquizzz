import type { Quiz, Section, Question, QuestionType } from '@/types/quiz';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const VALID_QUESTION_TYPES: QuestionType[] = [
  'multiple_choice_single',
  'true_false',
  'numeric',
  'short_answer',
  'matching'
];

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
    for (const key of keys) {
      if (typeof pairs[key] !== 'string') {
        errors.push(`Question ${index + 1}: All values in 'pairs' must be strings`);
        break;
      }
    }
  }
  
  return errors;
}

function validateQuestion(question: unknown, sectionType: QuestionType, index: number): string[] {
  const errors = validateBaseQuestion(question, index);
  
  switch (sectionType) {
    case 'multiple_choice_single':
      errors.push(...validateMultipleChoiceQuestion(question, index));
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
  
  if (quiz.mode !== 'practice') {
    errors.push("'mode' must be 'practice'");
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
    sections: parsed.sections.map((section: Section) => ({
      ...section,
      questions: section.questions.map((q: Question) => ({
        ...q,
        type: section.type
      }))
    }))
  };
  
  return quiz;
}
