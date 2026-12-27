import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminAndroidApp from '@/pages/admin/AdminAndroidApp';
import { adminCall } from '@/lib/admin-client';

const mocks = vi.hoisted(() => ({ start: vi.fn(), abort: vi.fn(), options: null as any }));
vi.mock('@/lib/admin-client', () => ({ adminCall: vi.fn() }));
vi.mock('@/lib/android-app', () => ({ androidAppQueryKey: ['android-app-settings'], formatApkSize: (n: number) => `${n} bytes` }));
vi.mock('@/hooks/use-toast', () => ({ toast: vi.fn() }));
vi.mock('tus-js-client', () => ({ Upload: class {
  constructor(_file: File, options: any) { mocks.options = options; }
  start = mocks.start; abort = mocks.abort;
} }));

const settings = { enabled: true, source: 'link', download_url: '', apk_path: '', file_name: '', file_size: null };
const renderAdmin = () => render(<QueryClientProvider client={new QueryClient({defaultOptions: { queries: { retry: false } }})}><AdminAndroidApp /></QueryClientProvider>);

describe('Admin Android download controls', () => {
  beforeEach(() => {
    vi.clearAllMocks(); mocks.options = null;
    vi.mocked(adminCall).mockImplementation(async (action, body) => {
      if (action === 'get_android_settings') return { settings };
      if (action === 'prepare_android_upload') return { path: 'admin/12345678-1234-1234-1234-123456789abc.apk', token: 'test-upload-token', bucket: 'android-apks' };
      return { settings: { ...settings, ...body } };
    });
  });

  it('requires a source, saves a direct link, and supports disabling downloads', async () => {
    renderAdmin();
    const save = await screen.findByRole('button', {name: 'Save download'});
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Direct APK download link'), {target: {value: 'https://example.com/app.apk'}});
    expect(save).toBeEnabled();
    fireEvent.click(save);
    await waitFor(() => expect(adminCall).toHaveBeenCalledWith('save_android_settings', expect.objectContaining({source: 'link', download_url: 'https://example.com/app.apk', enabled: true})));
    fireEvent.click(screen.getByRole('switch', {name: 'Enable Android downloads'}));
    await waitFor(() => expect(save).toBeEnabled());
    fireEvent.click(save);
    await waitFor(() => expect(adminCall).toHaveBeenCalledWith('save_android_settings', expect.objectContaining({enabled: false})));
  });

  it('uploads with a scoped token and never publishes before Save', async () => {
    renderAdmin();
    await screen.findByRole('tab', {name: 'Upload APK'});
    fireEvent.mouseDown(screen.getByRole('tab', {name: 'Upload APK'}), {button: 0, ctrlKey: false});
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Upload APK'}), {key: 'Enter'});
    const input = await screen.findByLabelText('Android APK file');
    const file = new File(['test'], 'JsonQuizzz.apk', {type: 'application/vnd.android.package-archive'});
    Object.defineProperty(file, 'slice', {value: () => ({arrayBuffer: async () => new Uint8Array([0x50,0x4b,3,4]).buffer})});
    fireEvent.change(input, {target: {files: [file]}});
    await waitFor(() => expect(mocks.start).toHaveBeenCalled());
    expect(mocks.options.headers).toEqual({'x-signature': 'test-upload-token'});
    expect(mocks.options.chunkSize).toBe(6 * 1024 * 1024);
    expect(screen.getByRole('button', {name: 'Save download'})).toBeDisabled();
    expect(vi.mocked(adminCall).mock.calls.some(([action]) => action === 'save_android_settings')).toBe(false);
    await act(async () => { mocks.options.onSuccess(); });
    await waitFor(() => expect(screen.getByRole('button', {name: 'Save download'})).toBeEnabled());
    fireEvent.click(screen.getByRole('button', {name: 'Save download'}));
    await waitFor(() => expect(adminCall).toHaveBeenCalledWith('save_android_settings', expect.objectContaining({source: 'upload', file_name: 'JsonQuizzz.apk', apk_path: 'admin/12345678-1234-1234-1234-123456789abc.apk'})));
  });

  it('cancels while upload authorization is pending without starting an upload', async () => {
    let resolveSigned: (value: any) => void;
    vi.mocked(adminCall).mockImplementation(async action => action === 'get_android_settings' ? {settings} : new Promise(resolve => { resolveSigned = resolve; }));
    renderAdmin();
    const tab = await screen.findByRole('tab', {name: 'Upload APK'});
    fireEvent.keyDown(tab, {key: 'Enter'});
    const input = await screen.findByLabelText('Android APK file');
    const file = new File(['test'], 'app.apk');
    Object.defineProperty(file, 'slice', {value: () => ({arrayBuffer: async () => new Uint8Array([0x50,0x4b,3,4]).buffer})});
    fireEvent.change(input, {target: {files: [file]}});
    await waitFor(() => expect(adminCall).toHaveBeenCalledWith('prepare_android_upload', expect.any(Object)));
    fireEvent.click(screen.getByRole('button', {name: 'Cancel upload'}));
    await act(async () => { resolveSigned!({path: 'admin/test.apk', token: 'test-token', bucket: 'android-apks'}); });
    await screen.findByRole('alert');
    expect(mocks.start).not.toHaveBeenCalled();
  });
});