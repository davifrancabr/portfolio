import { translateAuthError } from '@/features/auth/errors';
import { describe, expect, it } from 'vitest';

describe('translateAuthError', () => {
  it('traduz códigos conhecidos do Better Auth', () => {
    expect(translateAuthError({ code: 'USER_ALREADY_EXISTS' })).toBe(
      'Já existe uma conta com este e-mail.'
    );
    expect(
      translateAuthError({ code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' })
    ).toBe('Já existe uma conta com este e-mail.');
    expect(translateAuthError({ code: 'INVALID_EMAIL_OR_PASSWORD' })).toBe(
      'E-mail ou senha incorretos.'
    );
    expect(translateAuthError({ code: 'PASSWORD_TOO_SHORT' })).toBe(
      'A senha deve ter pelo menos 8 caracteres.'
    );
  });

  it('usa a mensagem original quando o código é desconhecido', () => {
    expect(
      translateAuthError({ code: 'NOVO_ERRO', message: 'Falha inesperada.' })
    ).toBe('Falha inesperada.');
    expect(translateAuthError({ message: 'Serviço indisponível.' })).toBe(
      'Serviço indisponível.'
    );
  });

  it('retorna uma mensagem genérica quando não há erro ou mensagem', () => {
    const fallback = 'Não foi possível concluir a operação.';

    expect(translateAuthError(undefined)).toBe(fallback);
    expect(translateAuthError(null)).toBe(fallback);
    expect(translateAuthError({})).toBe(fallback);
    expect(translateAuthError({ code: 'NOVO_ERRO' })).toBe(fallback);
  });
});
