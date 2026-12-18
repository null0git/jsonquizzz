// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { verifyAdminTurnstile } from '../../supabase/functions/admin-api/turnstile';

const valid = { success: true, action: 'admin_login', hostname: 'www.jsonquizzz.site' };
const fetchResult = (result: unknown) => vi.fn().mockResolvedValue(new Response(JSON.stringify(result)));

describe('admin Turnstile verification', () => {
  it.each(['www.jsonquizzz.site', 'jsonquizzz.site'])('accepts the correct action on %s', async (hostname) => {
    expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetchResult({ ...valid, hostname }))).toBe(true);
  });
  it.each(['localhost', '127.0.0.1', 'jsonquizzz.lovable.app', 'id-preview--3ec98487-a414-44e0-90c3-e2992df86ced.lovable.app', 'www.jsonquizzz.site.attacker.test'])('rejects unapproved host %s', async (hostname) => {
    expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetchResult({ ...valid, hostname }))).toBe(false);
  });
  it('rejects a token for another action', async () => {
    expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetchResult({ ...valid, action: 'share_quiz' }))).toBe(false);
  });
  it.each([false, 'true', undefined])('requires boolean success, not %s', async (success) => {
    expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetchResult({ ...valid, success }))).toBe(false);
  });
  it('rejects expired or replayed tokens reported by Cloudflare', async () => {
    expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetchResult({ success: false, 'error-codes': ['timeout-or-duplicate'] }))).toBe(false);
  });
  it.each([undefined, null, 123, '', ' ', 'x'.repeat(2049)])('rejects malformed tokens before making a request', async (token) => {
    const fetcher = fetchResult(valid);
    expect(await verifyAdminTurnstile(token, 'test-only-secret', 'unknown', fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('fails closed without configuration', async () => {
    const fetcher = fetchResult(valid);
    expect(await verifyAdminTurnstile('test-token', '', 'unknown', fetcher)).toBe(false);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('fails closed on network errors, invalid JSON, or non-OK responses', async () => {
    for (const fetcher of [vi.fn().mockRejectedValue(new Error('offline')), vi.fn().mockResolvedValue(new Response('invalid')), vi.fn().mockResolvedValue(new Response('{}', { status: 503 }))]) {
      expect(await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetcher)).toBe(false);
    }
  });
  it('calls the canonical endpoint with a timeout and omits unknown IP addresses', async () => {
    const fetcher = fetchResult(valid);
    await verifyAdminTurnstile('test-token', 'test-only-secret', 'unknown', fetcher);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(options.method).toBe('POST');
    expect(options.body.get('response')).toBe('test-token');
    expect(options.body.has('remoteip')).toBe(false);
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });
});
