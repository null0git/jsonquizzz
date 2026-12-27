// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { apkFileError, isSafeDownloadUrl, isOwnedApkPath, MAX_APK_BYTES } from '../../supabase/functions/admin-api/android-validation';

describe('Android APK download rules', () => {
  it('accepts APK uploads up to the configured limit', () => {
    expect(apkFileError('JsonQuizzz.apk', 1024)).toBeNull();
    expect(apkFileError('JsonQuizzz.APK', MAX_APK_BYTES)).toBeNull();
  });
  it('rejects oversized uploads', () => {
    expect(apkFileError('JsonQuizzz.apk', MAX_APK_BYTES + 1)).not.toBeNull();
  });
  it.each([0, -1, NaN, 1.5])('rejects invalid file size %s', size => {
    expect(apkFileError('JsonQuizzz.apk', size)).not.toBeNull();
  });
  it.each(['app.aab', 'app.apk.exe', '../app.apk', 'folder\\app.apk', 'app\n.apk'])('rejects non-APK or unsafe name %s', name => {
    expect(apkFileError(name, 100)).not.toBeNull();
  });
  it('accepts public HTTPS download links', () => {
    expect(isSafeDownloadUrl('https://downloads.example.com/JsonQuizzz.apk?version=2')).toBe(true);
  });
  it.each(['', 'https://', 'http://example.com/app.apk', 'javascript:alert(1)', '//example.com/app.apk', 'https://user:password@example.com/app.apk'])('rejects unsafe download link %s', url => {
    expect(isSafeDownloadUrl(url)).toBe(false);
  });
  it('allows only a scoped APK path for the verified administrator', () => {
    const name = '12345678-1234-1234-1234-123456789abc.apk';
    expect(isOwnedApkPath(`admin/${name}`, 'admin')).toBe(true);
    expect(isOwnedApkPath(`other/${name}`, 'admin')).toBe(false);
    expect(isOwnedApkPath(`admin/../${name}`, 'admin')).toBe(false);
    expect(isOwnedApkPath('admin/unsafe.exe', 'admin')).toBe(false);
  });
});