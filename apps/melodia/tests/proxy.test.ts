// @vitest-environment node

import { config, proxy } from '@/proxy';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

function makeRequest(url: string, cookie?: string) {
  return new NextRequest(url, {
    headers: cookie ? { cookie } : undefined
  });
}

describe('proxy', () => {
  it('redireciona visitantes sem sessão e preserva a origem', () => {
    const response = proxy(
      makeRequest('https://melodia.test/library?tab=playlists')
    );

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://melodia.test/login?next=%2Flibrary%3Ftab%3Dplaylists'
    );
  });

  it('não redireciona quando há cookie de sessão', () => {
    const response = proxy(
      makeRequest('https://melodia.test/admin', 'better-auth.session_token=abc')
    );

    expect(response.headers.get('location')).toBeNull();
    expect(response.status).toBe(200);
  });

  it('considera apenas o cookie de sessão do Better Auth', () => {
    const response = proxy(
      makeRequest('https://melodia.test/settings', 'tema=escuro')
    );

    expect(response.headers.get('location')).toContain('/login?next=');
  });

  it('protege todas as rotas privadas no matcher', () => {
    expect(config.matcher).toEqual([
      '/library/:path*',
      '/playlist/:path*',
      '/settings/:path*',
      '/admin/:path*',
      '/profile/:path*'
    ]);
  });
});
