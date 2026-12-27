import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export const androidDownloadStatsKey = ['android-download-stats'];

export function AndroidDownloadCounter() {
  const client = useQueryClient();
  const [live, setLive] = useState(false);
  const query = useQuery({
    queryKey: androidDownloadStatsKey,
    queryFn: async () => {
      const { data, error } = await supabase.from('android_download_stats').select('download_starts,tracking_started_at').eq('id', true).single();
      if (error) throw new Error('Download count is unavailable.');
      return data;
    },
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      if (timer) return;
      timer = setTimeout(() => { timer = undefined; void client.invalidateQueries({ queryKey: androidDownloadStatsKey }); }, 200);
    };
    const channel = supabase.channel(`android-download-stats-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'android_download_stats', filter: 'id=eq.true' }, refresh)
      .subscribe(status => {
        setLive(status === 'SUBSCRIBED');
        if (status === 'SUBSCRIBED') refresh();
      });
    return () => { if (timer) clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [client]);

  return (
    <div className="mt-5 rounded-xl border bg-background/70 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted"><Download className="h-4 w-4 text-muted-foreground" /></span>
          <div role="status" aria-live="polite" aria-atomic="true">
            <p className="text-xl font-semibold tabular-nums" data-testid="android-download-total">{query.data ? new Intl.NumberFormat('en').format(query.data.download_starts) : '—'}</p>
            <p className="text-xs text-muted-foreground">Recorded download starts</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground"><span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-primary' : 'bg-muted-foreground/50'}`} />{live ? 'Live' : 'Connecting…'}</span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{query.isError ? 'Count unavailable — no estimated numbers shown.' : 'Real download-link requests since tracking began. Not unique users or confirmed installs.'}</p>
      {query.isError && <button className="mt-1 text-xs underline underline-offset-2" onClick={() => query.refetch()}>Retry download count</button>}
    </div>
  );
}