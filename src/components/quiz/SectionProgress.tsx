import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Section } from '@/types/quiz';

interface SectionProgressProps {
  sections: Section[];
  currentSectionIndex: number;
  currentQuestionIndex: number;
}

export function SectionProgress({ 
  sections, 
  currentSectionIndex, 
  currentQuestionIndex 
}: SectionProgressProps) {
  const currentSection = sections[currentSectionIndex];
  const totalQuestionsInSection = currentSection?.questions.length || 0;
  const progressInSection = ((currentQuestionIndex + 1) / totalQuestionsInSection) * 100;

  const totalQuestions = sections.reduce((sum, s) => sum + s.questions.length, 0);
  const completedQuestions = sections
    .slice(0, currentSectionIndex)
    .reduce((sum, s) => sum + s.questions.length, 0) + currentQuestionIndex;
  const overallProgress = ((completedQuestions + 1) / totalQuestions) * 100;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Overall</span>
            <span className="font-medium">{completedQuestions + 1} / {totalQuestions}</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground truncate max-w-[180px]" title={currentSection?.title}>
              {currentSection?.title}
            </span>
            <span className="font-medium">{currentQuestionIndex + 1} / {totalQuestionsInSection}</span>
          </div>
          <Progress value={progressInSection} className="h-2" />
        </div>

        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground mb-2">Sections:</p>
          <div className="flex flex-wrap gap-2">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={`px-2 py-1 rounded text-xs font-medium ${
                  idx < currentSectionIndex
                    ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    : idx === currentSectionIndex
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {idx + 1}. {section.type.replace(/_/g, ' ')}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
