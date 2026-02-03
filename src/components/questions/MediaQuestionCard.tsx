import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, HelpCircle, Volume2, Image, Video, Play, Pause } from 'lucide-react';
import type { AudioQuestion, PictureQuestion, VideoQuestion, QuestionResult } from '@/types/quiz';
import { cn } from '@/lib/utils';

type MediaQuestion = AudioQuestion | PictureQuestion | VideoQuestion;

interface MediaQuestionCardProps {
  question: MediaQuestion;
  onSubmit: (result: QuestionResult) => void;
  isAnswered: boolean;
  result?: QuestionResult;
}

export function MediaQuestionCard({ question, onSubmit, isAnswered, result }: MediaQuestionCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleSubmit = () => {
    if (!selectedAnswer) return;

    const isCorrect = selectedAnswer === question.correctAnswer;

    onSubmit({
      questionId: question.id,
      isCorrect,
      pointsEarned: isCorrect ? question.points : 0,
      maxPoints: question.points,
      userAnswer: selectedAnswer,
    });
  };

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const getMediaIcon = () => {
    switch (question.type) {
      case 'audio': return <Volume2 className="h-5 w-5" />;
      case 'picture': return <Image className="h-5 w-5" />;
      case 'video': return <Video className="h-5 w-5" />;
    }
  };

  const getMediaTitle = () => {
    switch (question.type) {
      case 'audio': return 'Audio Question';
      case 'picture': return 'Picture Question';
      case 'video': return 'Video Question';
    }
  };

  const renderMedia = () => {
    switch (question.type) {
      case 'audio':
        return (
          <div className="flex flex-col items-center gap-4 p-6 bg-muted/50 rounded-lg">
            <audio 
              ref={audioRef}
              src={(question as AudioQuestion).audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            <Button
              variant="outline"
              size="lg"
              onClick={toggleAudio}
              className="gap-2"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              {isPlaying ? 'Pause Audio' : 'Play Audio'}
            </Button>
            <p className="text-sm text-muted-foreground">
              Click to listen to the audio
            </p>
          </div>
        );
      
      case 'picture':
        return (
          <div className="flex justify-center p-4 bg-muted/50 rounded-lg">
            <img
              src={(question as PictureQuestion).imageUrl}
              alt="Question image"
              className="max-w-full max-h-[400px] rounded-lg object-contain"
            />
          </div>
        );
      
      case 'video':
        return (
          <div className="flex justify-center p-4 bg-muted/50 rounded-lg">
            <video
              ref={videoRef}
              src={(question as VideoQuestion).videoUrl}
              controls
              className="max-w-full max-h-[400px] rounded-lg"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );
    }
  };

  const displayAnswer = isAnswered ? (result?.userAnswer as string) : selectedAnswer;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            {getMediaIcon()}
            <CardTitle className="text-lg font-medium">{getMediaTitle()}</CardTitle>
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

        {/* Media content */}
        {renderMedia()}

        {/* Question text */}
        <p className="text-lg font-medium">{question.question}</p>

        {/* Options */}
        <RadioGroup
          value={displayAnswer}
          onValueChange={setSelectedAnswer}
          disabled={isAnswered}
          className="space-y-3"
        >
          {question.options.map((option, index) => {
            const isSelected = displayAnswer === option;
            const isCorrect = option === question.correctAnswer;
            
            return (
              <div 
                key={index}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-lg border-2 transition-all',
                  !isAnswered && isSelected && 'border-primary bg-primary/10',
                  !isAnswered && !isSelected && 'hover:bg-muted/50',
                  isAnswered && isCorrect && 'border-green-500 bg-green-50 dark:bg-green-950',
                  isAnswered && isSelected && !isCorrect && 'border-red-500 bg-red-50 dark:bg-red-950',
                  isAnswered && !isSelected && !isCorrect && 'opacity-50'
                )}
              >
                <RadioGroupItem value={option} id={`${question.id}-${index}`} />
                <Label 
                  htmlFor={`${question.id}-${index}`}
                  className="flex-1 cursor-pointer"
                >
                  {option}
                </Label>
                {isAnswered && isCorrect && (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="h-5 w-5 text-red-500" />
                )}
              </div>
            );
          })}
        </RadioGroup>

        {isAnswered && result && (
          <div className={cn(
            'p-4 rounded-lg',
            result.isCorrect ? 'bg-green-50 dark:bg-green-950' : 'bg-red-50 dark:bg-red-950'
          )}>
            <div className="flex items-center gap-2 mb-2">
              {result.isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-700 dark:text-green-400">Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  <span className="font-medium text-red-700 dark:text-red-400">Incorrect</span>
                </>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <Button 
            onClick={handleSubmit} 
            className="w-full"
            disabled={!selectedAnswer}
          >
            Submit Answer
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
