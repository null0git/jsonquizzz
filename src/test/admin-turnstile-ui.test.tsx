import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { createRef } from 'react';
import { AdminTurnstile, type AdminTurnstileHandle } from '@/components/admin/AdminTurnstile';
import AdminLogin from '@/pages/admin/AdminLogin';
import { adminCall } from '@/lib/admin-client';

vi.mock('@/lib/admin-client', () => ({ adminCall: vi.fn(), getAdminSession: () => null, setAdminSession: vi.fn() }));
vi.mock('@/components/SEO', () => ({ SEO: () => null }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

function mockWidget() {
  vi.stubGlobal('location', { hostname: 'www.jsonquizzz.site' });
  let options: Parameters<NonNullable<typeof window.turnstile>['render']>[1];
  const api = {
    render: vi.fn((_container, value) => { options = value; return 'widget-1'; }),
    reset: vi.fn(), remove: vi.fn(),
  };
  window.turnstile = api;
  return { api, options: () => options };
}

describe('admin verification widget', () => {
  it('does not load or bypass the widget on unapproved hosts', () => {
    vi.stubGlobal('location', { hostname: 'localhost' });
    render(<MemoryRouter><AdminLogin /></MemoryRouter>);
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('available only on jsonquizzz.site or www.jsonquizzz.site');
  });
  it('invalidates expired/error/timeout tokens, retries, resets, and removes its own widget', async () => {
    const widget = mockWidget();
    const onToken = vi.fn();
    const ref = createRef<AdminTurnstileHandle>();
    const view = render(<AdminTurnstile ref={ref} onToken={onToken} />);
    await waitFor(() => expect(widget.api.render).toHaveBeenCalledTimes(1));
    expect(widget.options().action).toBe('admin_login');
    expect(widget.options().sitekey).toBe('0x4AAAAAAG1a0TD7ffIKkaj2');
    act(() => widget.options().callback('test-token'));
    expect(screen.getByRole('status')).toHaveTextContent('Verification complete.');
    for (const event of ['expired-callback', 'timeout-callback', 'error-callback'] as const) {
      act(() => widget.options().callback('test-token'));
      act(() => widget.options()[event]());
      expect(onToken).toHaveBeenLastCalledWith('');
    }
    fireEvent.click(screen.getByRole('button', { name: 'Retry verification' }));
    await waitFor(() => expect(widget.api.render).toHaveBeenCalledTimes(2));
    expect(widget.api.remove).toHaveBeenCalledWith('widget-1');
    act(() => ref.current?.reset());
    expect(widget.api.reset).toHaveBeenCalledWith('widget-1');
    expect(onToken).toHaveBeenLastCalledWith('');
    view.unmount();
    expect(widget.api.remove).toHaveBeenCalledTimes(2);
    delete window.turnstile;
  });
  it('requires a fresh token after each failed login attempt', async () => {
    const widget = mockWidget();
    vi.mocked(adminCall).mockRejectedValue(new Error('Invalid credentials'));
    render(<MemoryRouter><AdminLogin /></MemoryRouter>);
    await waitFor(() => expect(widget.api.render).toHaveBeenCalled());
    const submit = screen.getByRole('button', { name: 'Sign in' });
    expect(submit).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Email or username'), { target: { value: 'test-admin' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
    act(() => widget.options().callback('test-token'));
    expect(submit).toBeEnabled();
    fireEvent.submit(submit.closest('form')!);
    await waitFor(() => expect(widget.api.reset).toHaveBeenCalledWith('widget-1'));
    expect(adminCall).toHaveBeenCalledWith('login', { identifier: 'test-admin', password: 'test-password', 'cf-turnstile-response': 'test-token' });
    expect(submit).toBeDisabled();
    fireEvent.submit(submit.closest('form')!);
    expect(adminCall).toHaveBeenCalledTimes(1);
    act(() => widget.options().callback('fresh-test-token'));
    expect(submit).toBeEnabled();
    delete window.turnstile;
  });
});
