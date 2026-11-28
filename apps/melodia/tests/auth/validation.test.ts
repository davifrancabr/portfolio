import {
  signInSchema,
  signUpSchema,
  type SignUpInput
} from '@/features/auth/validation';
import { describe, expect, it } from 'vitest';

const validSignUp: SignUpInput = {
  name: 'Davi Franca',
  email: 'davi@exemplo.com',
  password: 'senhaSegura123',
  confirmPassword: 'senhaSegura123'
};

function messages(result: ReturnType<typeof signUpSchema.safeParse>) {
  if (result.success) return [];
  return result.error.issues.map(issue => issue.message);
}

describe('signInSchema', () => {
  it('normaliza o e-mail antes de validar', () => {
    expect(
      signInSchema.parse({
        email: '  Usuario@Exemplo.COM  ',
        password: 'segredo'
      })
    ).toEqual({ email: 'usuario@exemplo.com', password: 'segredo' });
  });

  it('rejeita e-mail inválido', () => {
    const result = signInSchema.safeParse({
      email: 'sem-arroba',
      password: 'segredo'
    });

    expect(result.success).toBe(false);
  });

  it('exige uma senha preenchida', () => {
    const result = signInSchema.safeParse({
      email: 'davi@exemplo.com',
      password: ''
    });

    expect(result.success).toBe(false);
  });
});

describe('signUpSchema', () => {
  it('aceita dados válidos', () => {
    const result = signUpSchema.safeParse(validSignUp);

    expect(result.success).toBe(true);
  });

  it('aplica trim e lowercase no e-mail', () => {
    const result = signUpSchema.parse({
      ...validSignUp,
      email: '  DAVI@Exemplo.com '
    });

    expect(result.email).toBe('davi@exemplo.com');
  });

  it.each([
    { field: 'name', value: 'A', message: 'Informe seu nome.' },
    {
      field: 'name',
      value: 'x'.repeat(81),
      message: 'O nome deve ter no máximo 80 caracteres.'
    },
    {
      field: 'password',
      value: 'curta',
      message: 'A senha deve ter pelo menos 8 caracteres.'
    },
    {
      field: 'password',
      value: 'x'.repeat(129),
      message: 'A senha deve ter no máximo 128 caracteres.'
    }
  ])('rejeita $field inválido', ({ field, value, message }) => {
    const result = signUpSchema.safeParse({ ...validSignUp, [field]: value });

    expect(messages(result)).toContain(message);
  });

  it('exige que a confirmação de senha seja igual à senha', () => {
    const result = signUpSchema.safeParse({
      ...validSignUp,
      confirmPassword: 'outraSenha123'
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          issue =>
            issue.message === 'As senhas não coincidem.' &&
            issue.path[0] === 'confirmPassword'
        )
      ).toBe(true);
    }
  });

  it('exige a confirmação de senha preenchida', () => {
    const result = signUpSchema.safeParse({
      ...validSignUp,
      confirmPassword: ''
    });

    expect(messages(result)).toContain('Confirme sua senha.');
  });
});
