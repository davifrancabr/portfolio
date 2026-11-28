import { formatTime } from '@/features/player/utils/format-time';
import { toSingleSliderValue } from '@/features/player/utils/slider-value';
import { describe, expect, it } from 'vitest';

describe('formatTime', () => {
  it.each([
    { ms: 0, expected: '0:00' },
    { ms: -1000, expected: '0:00' },
    { ms: Number.NaN, expected: '0:00' },
    { ms: Number.POSITIVE_INFINITY, expected: '0:00' },
    { ms: 999, expected: '0:00' },
    { ms: 1000, expected: '0:01' },
    { ms: 61_999, expected: '1:01' },
    { ms: 3_600_000, expected: '1:00:00' },
    { ms: 3_661_000, expected: '1:01:01' }
  ])('formata $ms ms como $expected', ({ ms, expected }) => {
    expect(formatTime(ms)).toBe(expected);
  });
});

describe('toSingleSliderValue', () => {
  it('devolve valores numéricos diretamente', () => {
    expect(toSingleSliderValue(42)).toBe(42);
  });

  it('usa o primeiro valor de um slider com múltiplos polegares', () => {
    expect(toSingleSliderValue([10, 90])).toBe(10);
  });

  it('retorna zero para um array vazio', () => {
    expect(toSingleSliderValue([])).toBe(0);
  });
});
