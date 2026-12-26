export const MAX_APK_BYTES = 2 * 1024 * 1024 * 1024;
export const APK_BUCKET = 'android-apks';

export function isSafeDownloadUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

export function apkFileError(name: string, size: number): string | null {
  if (!/\.apk$/i.test(name) || name.length > 255 || /[/\\\x00-\x1f]/.test(name)) return 'Choose an APK file.';
  if (!Number.isSafeInteger(size) || size <= 0) return 'The APK file is empty or invalid.';
  if (size > MAX_APK_BYTES) return 'APK uploads are limited to 2 GB. Use a direct download link for larger files.';
  return null;
}

export function isOwnedApkPath(path: string, adminId: string): boolean {
  const parts = path.split('/');
  return parts.length === 2 && parts[0] === adminId && /^[0-9a-f-]{36}\.apk$/.test(parts[1]);
}