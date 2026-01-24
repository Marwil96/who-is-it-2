import { describe, it, expect } from 'vitest';
import { checkGuess, getPuzzleNumber, getCategoryEmoji } from './people';

describe('checkGuess', () => {
  const person = {
    name: 'Albert Einstein',
    aliases: ['einstein', 'albert einstein'],
    category: 'Physicist',
  };

  it('returns true for exact match', () => {
    expect(checkGuess('Albert Einstein', person)).toBe(true);
  });

  it('returns true for case-insensitive match', () => {
    expect(checkGuess('albert einstein', person)).toBe(true);
  });

  it('returns true for alias match', () => {
    expect(checkGuess('einstein', person)).toBe(true);
  });

  it('returns false for incorrect guess', () => {
    expect(checkGuess('Isaac Newton', person)).toBe(false);
  });

  it('handles whitespace', () => {
    expect(checkGuess('  einstein  ', person)).toBe(true);
  });
});

describe('getPuzzleNumber', () => {
  it('returns 1 for launch date', () => {
    expect(getPuzzleNumber('2026-01-19')).toBe(1);
  });

  it('returns correct number for later dates', () => {
    expect(getPuzzleNumber('2026-01-20')).toBe(2);
    expect(getPuzzleNumber('2026-01-25')).toBe(7);
  });
});

describe('getCategoryEmoji', () => {
  it('returns correct emoji for known categories', () => {
    expect(getCategoryEmoji('Scientist')).toBe('🔬');
    expect(getCategoryEmoji('Physicist')).toBe('🔬');
    expect(getCategoryEmoji('Musician')).toBe('🎤');
    expect(getCategoryEmoji('Artist')).toBe('🎨');
    expect(getCategoryEmoji('Entertainer')).toBe('🎭');
    expect(getCategoryEmoji('Media Personality')).toBe('🎭');
    expect(getCategoryEmoji('Athlete')).toBe('⚽');
  });

  it('returns default emoji for unknown categories', () => {
    expect(getCategoryEmoji('unknown')).toBe('🔍');
  });
});
