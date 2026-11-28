import { getSafeRedirect, withRedirect } from '@/features/auth/utils';
import { describe, expect, it } from 'vitest';

describe('getSafeRedirect', () => {
  it('retorna o fallback quando não há destino', () => {
    expect(getSafeRedirect(undefined)).toBe('/');
    expect(getSafeRedirect('')).toBe('/');
    expect(getSafeRedirect(undefined, '/library')).toBe('/library');
  });

  it.each(['/library', '/profile/42?tab=playlists', '/admin#usuarios'])(
    'aceita o caminho interno %s',
    value => {
      expect(getSafeRedirect(value)).toBe(value);
    }
  );

  it.each([
    'https://evil.example',
    'evil.example',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)'
  ])('rejeita o destino não interno %s', value => {
    expect(getSafeRedirect(value)).toBe('/');
  });

  it('rejeita rotas de autenticação para evitar looping', () => {
    expect(getSafeRedirect('/login')).toBe('/');
    expect(getSafeRedirect('/register?next=/library')).toBe('/');
  });

  it('usa apenas o primeiro valor quando o parâmetro é repetido', () => {
    expect(getSafeRedirect(['/library', 'https://evil.example'])).toBe(
      '/library'
    );
    expect(getSafeRedirect(['https://evil.example', '/library'])).toBe('/');
  });
});

describe('withRedirect', () => {
  it('não adiciona o parâmetro quando o destino é a raiz', () => {
    expect(withRedirect('/register', '/')).toBe('/register');
  });

  it('codifica o destino como parâmetro next', () => {
    expect(withRedirect('/login', '/profile/42?tab=playlists')).toBe(
      '/login?next=%2Fprofile%2F42%3Ftab%3Dplaylists'
    );
  });
});
