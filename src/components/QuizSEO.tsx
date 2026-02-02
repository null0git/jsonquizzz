import { Helmet } from 'react-helmet-async';
import type { Quiz } from '@/types/quiz';

interface QuizSEOProps {
  quiz: Quiz;
}

const BASE_URL = 'https://jsonquizzz.lovable.app';
const DEFAULT_IMAGE = 'https://storage.googleapis.com/gpt-engineer-file-uploads/5babjdBRPaUs9h6X0ccSg0vqLTW2/uploads/1769935111389-jsonquizzz.png';

export function QuizSEO({ quiz }: QuizSEOProps) {
  const totalQuestions = quiz.sections.reduce(
    (sum, section) => sum + section.questions.length, 
    0
  );
  
  const questionTypes = [...new Set(quiz.sections.map(s => s.type))];
  const typeLabels: Record<string, string> = {
    multiple_choice_single: 'Multiple Choice',
    true_false: 'True/False',
    numeric: 'Numeric',
    short_answer: 'Short Answer',
    matching: 'Matching',
  };
  
  const formattedTypes = questionTypes
    .map(t => typeLabels[t] || t)
    .join(', ');

  const title = `${quiz.title} - Interactive Quiz`;
  const description = `Take the "${quiz.title}" quiz with ${totalQuestions} questions. Includes ${formattedTypes} questions. Practice mode with instant feedback and explanations.`;
  
  // JSON-LD structured data for Quiz
  const quizJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: quiz.title,
    description: description,
    educationalLevel: 'beginner',
    learningResourceType: 'Quiz',
    interactivityType: 'active',
    isAccessibleForFree: true,
    numberOfQuestions: totalQuestions,
    hasPart: quiz.sections.map(section => ({
      '@type': 'CreativeWork',
      name: section.title,
      learningResourceType: typeLabels[section.type] || section.type,
    })),
    provider: {
      '@type': 'Organization',
      name: 'JsonQuizzz',
      url: BASE_URL,
    },
  };

  return (
    <Helmet>
      {/* Dynamic Title & Description */}
      <title>{title} | JsonQuizzz</title>
      <meta name="title" content={`${title} | JsonQuizzz`} />
      <meta name="description" content={description} />
      <meta name="keywords" content={`${quiz.title}, quiz, practice test, ${formattedTypes}, educational quiz, study tool`} />
      
      {/* Open Graph */}
      <meta property="og:type" content="article" />
      <meta property="og:title" content={`${title} | JsonQuizzz`} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={DEFAULT_IMAGE} />
      
      {/* Twitter */}
      <meta name="twitter:title" content={`${title} | JsonQuizzz`} />
      <meta name="twitter:description" content={description} />
      
      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(quizJsonLd)}
      </script>
    </Helmet>
  );
}
