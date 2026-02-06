import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Share2, Copy, Check, Download, QrCode } from 'lucide-react';
import type { Quiz } from '@/types/quiz';
import { cn } from '@/lib/utils';

interface ShareQuizDialogProps {
  quiz: Quiz;
}

export function ShareQuizDialog({ quiz }: ShareQuizDialogProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [shareSettings, setShareSettings] = useState({
    shuffleQuestions: quiz.settings?.shuffleQuestions ?? false,
    shuffleOptions: quiz.settings?.shuffleOptions ?? false,
    showHints: quiz.settings?.showHints ?? true,
    showExplanations: quiz.settings?.showExplanations ?? true,
    instantFeedback: quiz.settings?.instantFeedback ?? true,
  });

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const practiceLink = `${baseUrl}/practice/${encodeURIComponent(quiz.quizId)}`;

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(practiceLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJSON = () => {
    const exportQuiz = {
      ...quiz,
      settings: {
        ...quiz.settings,
        ...shareSettings,
      },
    };
    
    const blob = new Blob([JSON.stringify(exportQuiz, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quiz.quizId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Generate a simple QR code using an external service
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(practiceLink)}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share Quiz
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Quiz</DialogTitle>
          <DialogDescription>
            Share this quiz with others or export it for later use.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="link">Share Link</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>
          
          <TabsContent value="link" className="space-y-4">
            <div className="space-y-2">
              <Label>Practice Link</Label>
              <div className="flex gap-2">
                <Input 
                  value={practiceLink}
                  readOnly
                  className="font-mono text-xs"
                />
                <Button 
                  onClick={handleCopyLink}
                  variant="outline"
                  size="icon"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Anyone with this link can practice the quiz immediately.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <Label>Share Settings</Label>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="shuffle-questions" className="text-sm font-normal">
                  Shuffle Questions
                </Label>
                <Switch
                  id="shuffle-questions"
                  checked={shareSettings.shuffleQuestions}
                  onCheckedChange={(checked) => 
                    setShareSettings(prev => ({ ...prev, shuffleQuestions: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="shuffle-options" className="text-sm font-normal">
                  Shuffle Options
                </Label>
                <Switch
                  id="shuffle-options"
                  checked={shareSettings.shuffleOptions}
                  onCheckedChange={(checked) => 
                    setShareSettings(prev => ({ ...prev, shuffleOptions: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="show-hints" className="text-sm font-normal">
                  Show Hints
                </Label>
                <Switch
                  id="show-hints"
                  checked={shareSettings.showHints}
                  onCheckedChange={(checked) => 
                    setShareSettings(prev => ({ ...prev, showHints: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="instant-feedback" className="text-sm font-normal">
                  Instant Feedback
                </Label>
                <Switch
                  id="instant-feedback"
                  checked={shareSettings.instantFeedback}
                  onCheckedChange={(checked) => 
                    setShareSettings(prev => ({ ...prev, instantFeedback: checked }))
                  }
                />
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full gap-2"
              onClick={() => setShowQR(!showQR)}
            >
              <QrCode className="h-4 w-4" />
              {showQR ? 'Hide' : 'Show'} QR Code
            </Button>

            {showQR && (
              <div className="flex justify-center p-4 bg-white rounded-lg">
                <img 
                  src={qrCodeUrl} 
                  alt="QR Code for quiz practice link"
                  className="w-48 h-48"
                />
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="export" className="space-y-4">
            <div className="space-y-2">
              <Label>Export Quiz JSON</Label>
              <p className="text-sm text-muted-foreground">
                Download the quiz as a JSON file that can be imported later or shared with others.
              </p>
            </div>
            
            <Button 
              onClick={handleExportJSON}
              className="w-full gap-2"
            >
              <Download className="h-4 w-4" />
              Download Quiz JSON
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
