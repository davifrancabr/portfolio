import {
  formatDate,
  formatDateTime,
  formatMonthYear
} from '@/features/profile/utils/formatDate';
import { describe, expect, it } from 'vitest';

const date = new Date('2026-11-25T20:30:00');

describe('formatadores de data', () => {
  it('aceita Date e string com o mesmo resultado', () => {
    expect(formatDate(date)).toBe(formatDate(date.toISOString()));
    expect(formatMonthYear(date)).toBe(formatMonthYear(date.toISOString()));
    expect(formatDateTime(date)).toBe(formatDateTime(date.toISOString()));
  });

  it('formata dia, mês e ano em pt-BR', () => {
    const formatted = formatDate(date);

    expect(formatted).toContain('25');
    expect(formatted).toContain('2026');
  });

  it('formata mês e ano por extenso', () => {
    const formatted = formatMonthYear(date);

    expect(formatted).toContain('novembro');
    expect(formatted).toContain('2026');
  });

  it('inclui hora e minuto na data e hora', () => {
    const formatted = formatDateTime(date);

    expect(formatted).toContain('25');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('20:30');
  });
});
