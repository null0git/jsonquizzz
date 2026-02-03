import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, HelpCircle, BookOpen } from 'lucide-react';
import type { ReadingComprehensionQuestion, QuestionResult, SubQuestion } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface ReadingComprehensionCardProps {
  question: ReadingComprehensionQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

interface SubQuestionAnswer {
  questionId: string;
  answer: string;
}

export function ReadingComprehensionCard({ question, onSubmit, isAnswered, result }: ReadingComprehensionCardProps) {
  const [answers, setAnswers] = useState<SubQuestionAnswer[]>(
    question.subQuestions.map(sq => ({ questionId: sq.id, answer: '' }))
  );
  const [showHint, setShowHint] = useState(false);

  const handleAnswerChange = (subQuestionId: string, value: string) => {
    if (isAnswered) return;
    setAnswers(prev => 
      prev.map(a => a.questionId === subQuestionId ? { ...a, answer: value } : a)
    );
  };

  const getAnswer = (subQuestionId: string) => {
    return answers.find(a => a.questionId === subQuestionId)?.answer || '';
  };

  const handleSubmit = () => {
    if (answers.some(a => !a.answer)) return;

    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    question.subQuestions.forEach(sq => {
      totalPoints += sq.points;
      const userAnswer = getAnswer(sq.id);
      if (userAnswer === sq.correctAnswer) {
        correctCount++;
        earnedPoints += sq.points;
      }
    });

    const isCorrect = correctCount === question.subQuestions.length;

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: earnedPoints,
      maxPoints: question.points,
      userAnswer: answers,
      partialScore: correctCount / question.subQuestions.length,
    });
  };

  const getSubmittedAnswer = (subQuestionId: string) => {
    if (!result) return '';
    const submittedAnswers = result.userAnswer as SubQuestionAnswer[];
    return submittedAnswers?.find(a => a.questionId === subQuestionId)?.answer || '';
  };

  const renderSubQuestion = (sq: SubQuestion, index: number) => {
    const currentAnswer = isAnswered ? getSubmittedAnswer(sq.id) : getAnswer(sq.id);
    const isSubCorrect = isAnswered && currentAnswer === sq.correctAnswer;

    return (
      <div key={sq.id} className="space-y-3 p-4 bg-muted/30 rounded-lg">
        <div className="flex items-start justify-between">
          <h4 className="font-medium">
            {index + 1}. {sq.question}
          </h4>
          <Badge variant="outline" className="text-xs">
            {sq.points} pts
          </Badge>
        </div>

        <RadioGroup
          value={currentAnswer}
          onValueChange={(value) => handleAnswerChange(sq.id, value)}
          disabled={isAnswered}
          className="space-y-2"
        >
          {sq.options.map((option, optIndex) => {
            const isSelected = currentAnswer === option;
            const isCorrectOption = option === sq.correctAnswer;
            
            return (
              <div 
                key={optIndex}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg border transition-all',
                  !isAnswered && isSelected && 'border-primary bg-primary/10',
                  !isAnswered && !isSelected && 'hover:bg-muted/50',
                  isAnswered && isCorrectOption && 'border-green-500 bg-green-50 dark:bg-green-950',
                  isAnswered && isSelected && !isCorrectOption && 'border-red-500 bg-red-50 dark:bg-red-950'
                )}
              >
                <RadioGroupItem value={option} id={`${sq.id}-${optIndex}`} />
                <Label 
                  htmlFor={`${sq.id}-${optIndex}`}
                  className="flex-1 cursor-pointer"
                >
                  {option}
                </Label>
                {isAnswered && isCorrectOption && (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="h-4 w-4 text-red-500" />
                )}
              </div>
            );
          })}
        </RadioGroup>

        {isAnswered && sq.explanation && (
          <p className="text-sm text-muted-foreground pl-2 border-l-2 border-primary/30">
            {sq.explanation}
          </p>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-medium">Reading Comprehension</CardTitle>
          </div>
          <Badge variant="secondary">{question.points} pts</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {question.hint && !isAnswered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHint(!showHint)}
            className="gap-2 text-muted-foreground"
          >
            <HelpCircle className="h-4 w-4" />
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </Button>
        )}

        {showHint && question.hint && (
          <div className="p-3 bg-muted rounded-lg text-sm">
            💡 {question.hint}
          </div>
        )}

        {/* Passage */}
        <div className="p-6 bg-card border rounded-lg">
          <h3 className="font-semibold mb-3 text-primary">Passage</h3>
          <p className="text-foreground leading-relaxed whitespace-pre-wrap">
            {question.passage}
          </p>
        </div>

        {/* Sub-questions */}
        <div className="space-y-4">
          <h3 className="font-semibold text-primary">Questions</h3>
          {question.subQuestions.map((sq, index) => renderSubQuestion(sq, index))}
        </div>

        {isAnswered && result && (
          <div className={cn(
            'p-4 rounded-lg',
            result.isCorrect ? 'bg-green-50 dark:bg-green-950' : 'bg-amber-50 dark:bg-amber-950'
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-700 dark:text-green-400">All Correct!</span>
                </>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  Score: {result.pointsEarned}/{result.maxPoints} pts
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={answers.some(a => !a.answer)}
          >
            Submit All Answers
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
