import peopleData from '@/data/people.json';

export interface Personality {
  style: string;
  catchphrases: string[];
  quirks: string;
}

export interface Person {
  name: string;
  aliases: string[];
  hint: string;
  category: string;
  personality?: Personality;
}

interface PeopleData {
  [date: string]: Person;
}

const people: PeopleData = peopleData;

export function getTodaysPerson(): Person | null {
  const today = new Date().toISOString().split('T')[0];
  return people[today] || null;
}

export function getPersonByDate(date: string): Person | null {
  return people[date] || null;
}

export function checkGuess(guess: string, person: Person): boolean {
  const normalizedGuess = guess.toLowerCase().trim();
  const normalizedName = person.name.toLowerCase();

  if (normalizedGuess === normalizedName) {
    return true;
  }

  return person.aliases.some(alias => alias.toLowerCase() === normalizedGuess);
}

export function getPuzzleNumber(date: string): number {
  // Launch date: 2026-01-19
  const launchDate = new Date('2026-01-19');
  const currentDate = new Date(date);
  const diffTime = currentDate.getTime() - launchDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

export function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    science: '🔬',
    music: '🎤',
    art: '🎨',
    entertainment: '🎭',
    sports: '⚽',
    politics: '🏛️',
    literature: '📚',
    film: '🎬',
  };
  return emojiMap[category] || '🎭';
}
