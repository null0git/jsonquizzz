import { supabase } from '@/integrations/supabase/client';

export interface AndroidAppSettings {
  enabled: boolean;
  source: 'link' | 'upload';
  download_url: string;
  apk_path: string;
  file_name: string;
  file_size: number | null;
}

export const androidAppQueryKey = ['android-app-settings'];

export async function getPublicAndroidSettings(): Promise<AndroidAppSettings | null> {
  const { data, error } = await supabase.from('android_app_settings').select('*').eq('id', true).maybeSingle();
  if (error) throw new Error('Could not load Android download details.');
  return data as AndroidAppSettings | null;
}

export async function getAndroidDownloadUrl(): Promise<string> {
  const { data, error } = await supabase.functions.invoke('admin-api', { body: { action: 'get_android_download', request_id: crypto.randomUUID() } });
  if (error || !data?.url) throw new Error('The APK download is unavailable. Please try again later.');
  return data.url;
}

export function formatApkSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}