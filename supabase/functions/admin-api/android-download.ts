import { isSafeDownloadUrl } from './android-validation.ts';

type Release = { source: string; download_url: string; apk_path: string };

// Record only after the configured release has a usable delivery URL.
export async function prepareTrackedAndroidDownload(
  release: Release,
  requestId: string,
  sign: (path: string) => Promise<string | null>,
  record: (requestId: string, source: string) => Promise<number>,
): Promise<{ url: string; download_starts: number } | null> {
  let url: string | null = null;
  if (release.source === 'link') {
    if (isSafeDownloadUrl(release.download_url)) url = release.download_url;
  } else if (release.source === 'upload' && release.apk_path) {
    url = await sign(release.apk_path);
  }
  if (!url) return null;
  return { url, download_starts: await record(requestId, release.source) };
}