import { useState } from 'react';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Share2, Copy, Check, Download, QrCode, Clock, Shield, Link2, AlertCircle, Loader2 } from 'lucide-react';
import type { Quiz } from '@/types/quiz';
import { saveQuizForSharing, getTimeUntilExpiration } from '@/lib/quiz-storage';
import { getQuizEmbedLink, getQuizIframeCode } from '@/lib/quiz-embed';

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
  const [embedCopied, setEmbedCopied] = useState<'link' | 'code' | null>(null);
  const [showQR, setShowQR] = useState(false);
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shareSettings, setShareSettings] = useState({
    shuffleQuestions: quiz.settings?.shuffleQuestions ?? false,
    shuffleOptions: quiz.settings?.shuffleOptions ?? false,
    showHints: quiz.settings?.showHints ?? true,
    instantFeedback: quiz.settings?.instantFeedback ?? true,
  });

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const embedLink = shareData ? getQuizEmbedLink(shareData.link) : '';
  const iframeCode = embedLink ? getQuizIframeCode(embedLink) : '';

  const handleCopyEmbed = async (kind: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(kind === 'link' ? embedLink : iframeCode);
      setEmbedCopied(kind);
      setTimeout(() => setEmbedCopied(null), 2000);
    } catch {
      setError('Could not copy automatically. Select the text and copy it manually.');
    }
  };

  const handleGenerateLink = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const quizToShare = {
        ...quiz,
        settings: { ...quiz.settings, ...shareSettings },
      };

      const { shareId, expiresAt } = await saveQuizForSharing(quizToShare);

      let link = `${baseUrl}/practice/${shareId}`;
      const params = new URLSearchParams();
      if (shareSettings.shuffleQuestions) params.set('shuffle', 'true');
      if (shareSettings.shuffleOptions) params.set('shuffleOptions', 'true');
      if (params.toString()) link += `?${params.toString()}`;

      setShareData({ shareId, expiresAt, link });
    } catch {
      setError('Failed to generate share link. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareData) return;
    await navigator.clipboard.writeText(shareData.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJSON = () => {
    const exportQuiz = { ...quiz, settings: { ...quiz.settings, ...shareSettings } };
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

  const qrCodeUrl = shareData
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareData.link)}`
    : '';

  const updateSetting = (key: string, checked: boolean) => {
    setShareSettings(prev => ({ ...prev, [key]: checked }));
    setShareData(null);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share Quiz</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" /> Share Quiz
          </DialogTitle>
          <DialogDescription>
            Generate a shareable link that works on any device.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="link">Share Link</TabsTrigger>
            <TabsTrigger value="embed">Embed</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-4">
            <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
              <Label className="text-sm font-medium">Share Settings</Label>
              {[
                { id: 'shuffleQuestions', label: 'Shuffle Questions' },
                { id: 'shuffleOptions', label: 'Shuffle Options' },
                { id: 'showHints', label: 'Show Hints' },
                { id: 'instantFeedback', label: 'Instant Feedback' },
              ].map(({ id, label }) => (
                <div key={id} className="flex items-center justify-between">
                  <Label htmlFor={id} className="text-sm font-normal">{label}</Label>
                  <Switch
                    id={id}
                    checked={shareSettings[id as keyof typeof shareSettings]}
                    onCheckedChange={(checked) => updateSetting(id, checked)}
                  />
                </div>
              ))}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!shareData ? (
              <Button onClick={handleGenerateLink} className="w-full gap-2" disabled={isGenerating}>
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {isGenerating ? 'Generating...' : 'Generate Share Link'}
              </Button>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label>Practice Link</Label>
                    <Badge variant="secondary" className="gap-1"><Shield className="h-3 w-3" />Cross-device</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Input value={shareData.link} readOnly className="font-mono text-xs" />
                    <Button onClick={handleCopyLink} variant="outline" size="icon">
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <span>Expires in <strong>{getTimeUntilExpiration(shareData.expiresAt.toISOString())}</strong></span>
                    <Badge variant="outline" className="text-xs">{shareData.expiresAt.toLocaleDateString()}</Badge>
                  </AlertDescription>
                </Alert>

                <div className="text-xs text-muted-foreground space-y-1">
                  <p className="flex items-center gap-1"><Shield className="h-3 w-3" />Works across all devices & browsers</p>
                  <p className="flex items-center gap-1"><Clock className="h-3 w-3" />Renews for 48 hours on each access</p>
                </div>

                <Button variant="outline" className="w-full gap-2" onClick={() => setShowQR(!showQR)}>
                  <QrCode className="h-4 w-4" /> {showQR ? 'Hide' : 'Show'} QR Code
                </Button>

                {showQR && (
                  <div className="flex justify-center p-4 bg-white rounded-lg">
                    <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                  </div>
                )}

                <Button variant="ghost" size="sm" onClick={() => setShareData(null)} className="w-full text-muted-foreground">
                  Generate New Link
                </Button>
              </>
            )}
          </TabsContent>

          <TabsContent value="embed" className="space-y-4">
            {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
            {!shareData ? (
              <Button onClick={handleGenerateLink} disabled={isGenerating} className="w-full gap-2">
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {isGenerating ? 'Generating...' : 'Generate Embed Link'}
              </Button>
            ) : <>
              <div className="space-y-2">
                <Label htmlFor="embed-link">Embed Link</Label>
                <div className="flex gap-2">
                  <Input id="embed-link" value={embedLink} readOnly className="min-w-0 font-mono text-xs" onFocus={event => event.target.select()} />
                  <Button variant="outline" size="icon" className="shrink-0" aria-label="Copy embed link" onClick={() => handleCopyEmbed('link')}>
                    {embedCopied === 'link' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="iframe-code">HTML iframe</Label>
                <Textarea id="iframe-code" readOnly value={iframeCode} className="min-h-[140px] font-mono text-xs break-all" onFocus={event => event.target.select()} />
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="gap-2" onClick={() => handleCopyEmbed('code')}>
                    {embedCopied === 'code' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {embedCopied === 'code' ? 'Copied' : 'Copy iframe'}
                  </Button>
                  <Button variant="outline" asChild><a href={embedLink} target="_blank" rel="noopener noreferrer">Preview Quiz</a></Button>
                </div>
              </div>
              <Alert><Clock className="h-4 w-4" /><AlertDescription>Expires in <strong>{getTimeUntilExpiration(shareData.expiresAt.toISOString())}</strong></AlertDescription></Alert>
            </>}
          </TabsContent>

          <TabsContent value="export" className="space-y-4">
            <div className="space-y-2">
              <Label>Export Quiz JSON</Label>
              <p className="text-sm text-muted-foreground">Download as a JSON file. This file never expires.</p>
            </div>
            <Button onClick={handleExportJSON} className="w-full gap-2">
              <Download className="h-4 w-4" /> Download Quiz JSON
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
