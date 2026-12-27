import { Download, FileDown, Smartphone, ArrowDownToLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { androidAppQueryKey, getPublicAndroidSettings, getAndroidDownloadUrl, formatApkSize } from '@/lib/android-app';
import { AndroidDownloadCounter } from '@/components/AndroidDownloadCounter';

export function AndroidAppSection() {
  const query = useQuery({ queryKey: androidAppQueryKey, queryFn: getPublicAndroidSettings });
  const settings = query.data;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const available = settings?.enabled && (settings.source === 'upload' ? !!settings.apk_path : !!settings.download_url);
  const download = async () => {
    setDownloading(true); setDownloadError('');
    try { window.location.assign(await getAndroidDownloadUrl()); }
    catch (error) { setDownloadError((error as Error).message); }
    finally { setDownloading(false); }
  };
  return (
    <section id="android-app" aria-labelledby="android-app-title" className="mx-auto my-10 w-full max-w-4xl scroll-mt-24 px-4">
      <div className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[1fr_220px] md:items-center">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> JsonQuizzz for Android
            </span>
            <h2 id="android-app-title" className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Your quizzes.<br /><span className="text-muted-foreground">Now in your pocket.</span></h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Take quizzes on your Android phone with the JsonQuizzz app. A dedicated place for your next study session.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" disabled={!available || downloading || query.isPending} onClick={download} aria-describedby="android-download-status" className="h-12 rounded-xl px-5 disabled:opacity-70">
                <Download aria-hidden="true" /> {downloading ? 'Preparing download…' : 'Download Android APK'}
              </Button>
              <span className="text-xs text-muted-foreground">Android · APK file{available && settings?.file_size ? ` · ${formatApkSize(settings.file_size)}` : ''}</span>
            </div>
            <p id="android-download-status" className="mt-3 text-xs text-muted-foreground" role="status">{query.isPending ? 'Checking download availability…' : query.isError ? 'Download details could not be loaded.' : available ? 'Download the app, then follow the installation steps below.' : 'The Android download is not available yet.'}</p>
            {query.isError && <Button variant="link" size="sm" onClick={() => query.refetch()}>Retry download details</Button>}
            {downloadError && <p role="alert" className="mt-2 text-sm text-destructive">{downloadError}</p>}
            <AndroidDownloadCounter />
          </div>
          <div aria-hidden="true" className="hidden justify-center md:flex">
            <div className="relative flex h-64 w-44 flex-col items-center justify-center rounded-[2.5rem] border-4 border-primary/20 bg-background/90 shadow-xl">
              <div className="absolute top-3 h-1.5 w-12 rounded-full bg-primary/20" />
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-sm"><Smartphone className="h-10 w-10" strokeWidth={1.5} /></div>
              <span className="mt-5 text-lg font-bold tracking-tight">JsonQuizzz</span>
              <span className="mt-1 text-xs text-muted-foreground">Made for Android</span>
              <div className="absolute bottom-3 h-1 w-14 rounded-full bg-primary/20" />
            </div>
          </div>
        </div>
        <div className="relative border-t bg-background/60 px-6 py-5 sm:px-10">
          <h3 className="text-sm font-semibold">How to install an APK</h3>
          <ol className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            {[
              { icon: ArrowDownToLine, title: 'Download', detail: 'Save the APK on your Android phone.' },
              { icon: FileDown, title: 'Open the file', detail: 'Find it in your Downloads folder and tap it.' },
              { icon: Smartphone, title: 'Install & start', detail: 'Follow the Android prompts, then open JsonQuizzz.' },
            ].map(({ icon: Icon, title, detail }, index) => (
              <li key={title} className="flex items-start gap-3">
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted"><Icon className="h-4 w-4 text-muted-foreground" /></span>
                <div><p className="font-medium"><span className="text-muted-foreground">{index + 1}.</span> {title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Android may ask you to allow installs from your browser. Only allow this for an app you trust; you can turn it off afterward. This APK is for Android, not iPhone.</p>
        </div>
      </div>
    </section>
  );
}