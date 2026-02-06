import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, Circle, SkipForward, ArrowRight, Send } from 'lucide-react';
import type { Section, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface QuizReviewProps {
  sections: Section[];
  questionResults: Map<string, QuestionResult>;
  skippedQuestions: Set<string>;
  onNavigateToQuestion: (sectionIndex: number, questionIndex: number) => void;
  onSubmitQuiz: () => void;
  currentSectionIndex: number;
  currentQuestionIndex: number;
}

export function QuizReview({
  sections,
  questionResults,
  skippedQuestions,
  onNavigateToQuestion,
  onSubmitQuiz,
  currentSectionIndex,
  currentQuestionIndex,
}: QuizReviewProps) {
  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const answeredCount = questionResults.size;
  const skippedCount = skippedQuestions.size;
  const unansweredCount = totalQuestions - answeredCount;

  let questionCounter = 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Review & Submit</CardTitle>
        <div className="flex flex-wrap gap-2 mt-2">
          <Badge variant="outline" className="gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-600" />
            {answeredCount} Answered
          </Badge>
          <Badge variant="outline" className="gap-1">
            <SkipForward className="h-3 w-3 text-yellow-600" />
            {skippedCount} Skipped
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Circle className="h-3 w-3 text-muted-foreground" />
            {unansweredCount} Remaining
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ScrollArea className="h-[200px] pr-4">
          <div className="space-y-4">
            {sections.map((section, sectionIdx) => (
              <div key={sectionIdx}>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {section.title}
                </p>
                <div className="flex flex-wrap gap-1">
                  {section.questions.map((question, qIdx) => {
                    questionCounter++;
                    const isAnswered = questionResults.has(question.id);
                    const isSkipped = skippedQuestions.has(question.id);
                    const isCurrent = sectionIdx === currentSectionIndex && qIdx === currentQuestionIndex;
                    
                    return (
                      <button
                        key={question.id}
                        onClick={() => onNavigateToQuestion(sectionIdx, qIdx)}
                        className={cn(
                          "w-8 h-8 rounded text-xs font-medium transition-colors",
                          "hover:ring-2 hover:ring-primary hover:ring-offset-1",
                          isCurrent && "ring-2 ring-primary",
                          isAnswered && !isCurrent && "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400",
                          isSkipped && !isAnswered && "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-400",
                          !isAnswered && !isSkipped && !isCurrent && "bg-muted text-muted-foreground"
                        )}
                        title={`Question ${questionCounter}: ${isAnswered ? 'Answered' : isSkipped ? 'Skipped' : 'Not answered'}`}
                      >
                        {questionCounter}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {skippedCount > 0 && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              You have {skippedCount} skipped question{skippedCount > 1 ? 's' : ''}. 
              Click on the yellow boxes above to review them.
            </p>
          </div>
        )}

        <Button 
          onClick={onSubmitQuiz}
          className="w-full gap-2"
          variant={unansweredCount > 0 ? "outline" : "default"}
        >
          <Send className="h-4 w-4" />
          {unansweredCount > 0 ? `Submit (${unansweredCount} unanswered)` : 'Submit Quiz'}
        </Button>
      </CardContent>
    </Card>
  );
}
