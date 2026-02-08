import { useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Share2, Copy, Check, Download, QrCode, Clock, Shield, Link2, AlertCircle } from 'lucide-react';
import type { Quiz } from '@/types/quiz';
import { saveQuizForSharing, getTimeUntilExpiration } from '@/lib/quiz-storage';
import { cn } from '@/lib/utils';

interface ShareQuizDialogProps {
  quiz: Quiz;
}

interface ShareData {
  shareId: string;
  expiresAt: Date;
  link: string;
}

export function ShareQuizDialog({ quiz }: ShareQuizDialogProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareSettings, setShareSettings] = useState({
    shuffleQuestions: quiz.settings?.shuffleQuestions ?? false,
    shuffleOptions: quiz.settings?.shuffleOptions ?? false,
    showHints: quiz.settings?.showHints ?? true,
    showExplanations: quiz.settings?.showExplanations ?? true,
    instantFeedback: quiz.settings?.instantFeedback ?? true,
  });

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleGenerateLink = () => {
    setIsGenerating(true);
    
    // Create quiz with merged settings
    const quizToShare = {
      ...quiz,
      settings: {
        ...quiz.settings,
        ...shareSettings,
      },
    };
    
    // Save to storage and get secure share ID
    const { shareId, expiresAt } = saveQuizForSharing(quizToShare);
    
    // Build practice link with settings
    let link = `${baseUrl}/practice/${shareId}`;
    const params = new URLSearchParams();
    if (shareSettings.shuffleQuestions) params.set('shuffle', 'true');
    if (shareSettings.shuffleOptions) params.set('shuffleOptions', 'true');
    if (params.toString()) link += `?${params.toString()}`;
    
    setShareData({ shareId, expiresAt, link });
    setIsGenerating(false);
  };

  const handleCopyLink = async () => {
    if (!shareData) return;
    await navigator.clipboard.writeText(shareData.link);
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

  // Generate QR code URL
  const qrCodeUrl = shareData 
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareData.link)}`
    : '';

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share Quiz
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Quiz
          </DialogTitle>
          <DialogDescription>
            Generate a secure, shareable link for your quiz.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="link">Share Link</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>
          
          <TabsContent value="link" className="space-y-4">
            {/* Share Settings */}
            <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
              <Label className="text-sm font-medium">Share Settings</Label>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="shuffle-questions" className="text-sm font-normal">
                  Shuffle Questions
                </Label>
                <Switch
                  id="shuffle-questions"
                  checked={shareSettings.shuffleQuestions}
                  onCheckedChange={(checked) => {
                    setShareSettings(prev => ({ ...prev, shuffleQuestions: checked }));
                    setShareData(null); // Reset share data when settings change
                  }}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="shuffle-options" className="text-sm font-normal">
                  Shuffle Options
                </Label>
                <Switch
                  id="shuffle-options"
                  checked={shareSettings.shuffleOptions}
                  onCheckedChange={(checked) => {
                    setShareSettings(prev => ({ ...prev, shuffleOptions: checked }));
                    setShareData(null);
                  }}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="show-hints" className="text-sm font-normal">
                  Show Hints
                </Label>
                <Switch
                  id="show-hints"
                  checked={shareSettings.showHints}
                  onCheckedChange={(checked) => {
                    setShareSettings(prev => ({ ...prev, showHints: checked }));
                    setShareData(null);
                  }}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="instant-feedback" className="text-sm font-normal">
                  Instant Feedback
                </Label>
                <Switch
                  id="instant-feedback"
                  checked={shareSettings.instantFeedback}
                  onCheckedChange={(checked) => {
                    setShareSettings(prev => ({ ...prev, instantFeedback: checked }));
                    setShareData(null);
                  }}
                />
              </div>
            </div>

            {/* Generate Link Button */}
            {!shareData ? (
              <Button 
                onClick={handleGenerateLink} 
                className="w-full gap-2"
                disabled={isGenerating}
              >
                <Link2 className="h-4 w-4" />
                Generate Secure Share Link
              </Button>
            ) : (
              <>
                {/* Share Link Display */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label>Practice Link</Label>
                    <Badge variant="secondary" className="gap-1">
                      <Shield className="h-3 w-3" />
                      Secure
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      value={shareData.link}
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
                </div>

                {/* Expiration Notice */}
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <span>Link expires in <strong>{getTimeUntilExpiration(shareData.expiresAt.getTime())}</strong></span>
                    <Badge variant="outline" className="text-xs">
                      {shareData.expiresAt.toLocaleDateString()}
                    </Badge>
                  </AlertDescription>
                </Alert>

                {/* Security Info */}
                <div className="text-xs text-muted-foreground space-y-1">
                  <p className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    16-character secure ID for enhanced security
                  </p>
                  <p className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Link renews for 48 hours on each access
                  </p>
                </div>

                {/* QR Code Toggle */}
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

                {/* Regenerate Button */}
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShareData(null)}
                  className="w-full text-muted-foreground"
                >
                  Generate New Link
                </Button>
              </>
            )}
          </TabsContent>
          
          <TabsContent value="export" className="space-y-4">
            <div className="space-y-2">
              <Label>Export Quiz JSON</Label>
              <p className="text-sm text-muted-foreground">
                Download the quiz as a JSON file that can be imported later or shared with others. This file never expires.
              </p>
            </div>
            
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                JSON files contain the full quiz data and can be imported by anyone using JsonQuizzz.
              </AlertDescription>
            </Alert>
            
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
