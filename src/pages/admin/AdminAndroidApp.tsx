import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload as TusUpload } from 'tus-js-client';
import { adminCall } from '@/lib/admin-client';
import { androidAppQueryKey, formatApkSize, type AndroidAppSettings } from '@/lib/android-app';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Smartphone, Save, ExternalLink, Upload, Link as LinkIcon } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function AdminAndroidApp() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['admin-android-settings'], queryFn: () => adminCall<{settings: AndroidAppSettings}>('get_android_settings') });
  const [form, setForm] = useState<AndroidAppSettings | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const upload = useRef<TusUpload | null>(null);
  const uploadAttempt = useRef(0);
  const active = useRef(true);
  useEffect(() => { if (query.data) setForm(query.data.settings); }, [query.data]);
  useEffect(() => { active.current = true; return () => { active.current = false; uploadAttempt.current++; void upload.current?.abort(); }; }, []);

  const save = useMutation({
    mutationFn: () => adminCall<{settings: AndroidAppSettings}>('save_android_settings', { ...form }),
    onSuccess: async (data) => {
      setForm(data.settings);
      await Promise.all([client.invalidateQueries({ queryKey: ['admin-android-settings'] }), client.invalidateQueries({ queryKey: androidAppQueryKey })]);
      toast({ title: 'Android download saved', description: 'Your homepage now uses these settings.' });
    },
    onError: (error: Error) => toast({ title: 'Save failed', description: error.message, variant: 'destructive' }),
  });

  const startUpload = async (file: File) => {
    const attempt = ++uploadAttempt.current;
    setUploadError('');
    if (!/\.apk$/i.test(file.name)) { setUploadError('Choose an APK file.'); return; }
    if (!file.size || file.size > 2 * 1024 * 1024 * 1024) { setUploadError('Choose a non-empty APK up to 2 GB, or use a direct link.'); return; }
    setUploading(true); setProgress(0); setSelectedFile(file.name);
    try {
      const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      if (signature[0] !== 0x50 || signature[1] !== 0x4b || signature[2] !== 3 || signature[3] !== 4) throw new Error('This file does not look like an APK archive. Export the APK from your Android project.');
      const signed = await adminCall<{ path: string; token: string; bucket: string }>('prepare_android_upload', { file_name: file.name, file_size: file.size });
      if (!active.current || attempt !== uploadAttempt.current) return;
      upload.current = new TusUpload(file, {
        endpoint: `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/upload/resumable`,
        headers: { 'x-signature': signed.token },
        metadata: { bucketName: signed.bucket, objectName: signed.path, contentType: 'application/vnd.android.package-archive', cacheControl: '3600' },
        chunkSize: 6 * 1024 * 1024, retryDelays: [0, 1000, 3000, 5000, 10000],
        uploadDataDuringCreation: true, storeFingerprintForResuming: false,
        onProgress: (sent, total) => { if (active.current && attempt === uploadAttempt.current) setProgress(Math.round(sent / total * 100)); },
        onError: () => { if (active.current && attempt === uploadAttempt.current) { setUploading(false); setUploadError('Upload failed after retries. Check your connection and try again, or use a direct link.'); } },
        onSuccess: () => {
          if (!active.current || attempt !== uploadAttempt.current) return;
          setUploading(false); setProgress(100);
          setForm(prev => prev && ({ ...prev, source: 'upload', apk_path: signed.path, file_name: file.name, file_size: file.size }));
          toast({ title: 'APK uploaded', description: 'Click Save download to publish it on your homepage.' });
        },
      });
      upload.current.start();
    } catch (error) { if (active.current && attempt === uploadAttempt.current) { setUploading(false); setUploadError((error as Error).message); } }
  };

  const cancelUpload = async () => { uploadAttempt.current++; await upload.current?.abort(); setUploading(false); setUploadError('Upload cancelled. Your previously saved download is unchanged.'); };

  if (query.isPending) return <p className="text-muted-foreground">Loading Android app settings…</p>;
  if (query.isError) return <div role="alert" className="space-y-3"><p>Could not load Android settings: {query.error.message}</p><Button onClick={() => query.refetch()}>Retry settings</Button></div>;
  if (!form) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="flex items-center gap-2 text-2xl font-semibold"><Smartphone className="h-6 w-6" /> Android app</h1><p className="mt-2 text-sm text-muted-foreground">Manage the download in your homepage’s Android showcase.</p></div>
        <Button variant="outline" asChild><a href="/#android-app" target="_blank" rel="noopener noreferrer"><ExternalLink /> View showcase</a></Button>
      </div>
      <Card><CardContent className="flex items-center justify-between gap-4 pt-6"><div><Label htmlFor="android-enabled">Enable Android downloads</Label><p className="mt-1 text-xs text-muted-foreground">When off, visitors cannot request new download links.</p></div><Switch id="android-enabled" disabled={uploading || save.isPending} checked={form.enabled} onCheckedChange={enabled => setForm({ ...form, enabled })} /></CardContent></Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Choose how to deliver your app</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <Tabs value={form.source} onValueChange={source => setForm({ ...form, source: source as 'link' | 'upload' })}>
            <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="upload" disabled={uploading || save.isPending}><Upload className="mr-2 h-4 w-4" /> Upload APK</TabsTrigger><TabsTrigger value="link" disabled={uploading || save.isPending}><LinkIcon className="mr-2 h-4 w-4" /> Direct link</TabsTrigger></TabsList>
            <TabsContent value="upload" className="space-y-4 pt-4">
              <div className="rounded-xl border border-dashed bg-muted/30 p-5">
                <Label htmlFor="android-apk">Android APK file</Label>
                <Input id="android-apk" type="file" accept=".apk,application/vnd.android.package-archive" className="mt-3 h-auto min-h-11 cursor-pointer py-2" disabled={uploading || save.isPending} onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) void startUpload(file); }} />
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Up to 2 GB. Files upload directly to Lovable Cloud in chunks, with automatic retries. Upload a signed release APK, not an AAB. Visitors can download it after you save.</p>
              </div>
              {uploading && <div className="space-y-2" role="status"><p className="break-all text-sm">Uploading {selectedFile} — {progress}%</p><Progress value={progress} aria-label="APK upload progress" /><Button variant="outline" size="sm" onClick={cancelUpload}>Cancel upload</Button></div>}
              {uploadError && <p role="alert" className="text-sm text-destructive">{uploadError}</p>}
              {form.apk_path && !uploading && <div className="rounded-lg border p-3 text-sm"><p className="break-all font-medium">{form.file_name}</p><p className="mt-1 text-muted-foreground">{form.file_size ? formatApkSize(form.file_size) : 'Uploaded APK'} · Ready to save</p></div>}
            </TabsContent>
            <TabsContent value="link" className="space-y-3 pt-4">
              <Label htmlFor="android-url">Direct APK download link</Label>
              <Input id="android-url" type="url" value={form.download_url} disabled={save.isPending} placeholder="https://…/JsonQuizzz.apk" onChange={e => setForm({ ...form, download_url: e.target.value })} />
              <p className="text-xs leading-relaxed text-muted-foreground">Use a public HTTPS link to the APK itself, not a private sharing page. The file stays on your chosen host; visitors follow that link. The host controls whether it downloads immediately.</p>
            </TabsContent>
          </Tabs>
          <div className="border-t pt-5"><Button onClick={() => save.mutate()} disabled={uploading || save.isPending || (form.enabled && (form.source === 'upload' ? !form.apk_path : !form.download_url.trim()))}><Save /> {save.isPending ? 'Saving…' : 'Save download'}</Button><p className="mt-3 text-xs text-muted-foreground">Uploading or editing a link does not replace your live download until you save.</p></div>
        </CardContent>
      </Card>
    </div>
  );
}