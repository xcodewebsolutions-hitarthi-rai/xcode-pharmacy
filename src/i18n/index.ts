import type { Language } from '@/types/pharmacy';
import { en } from './en';
import { hi } from './hi';
import type { Dictionary } from './types';

const dictionaries: Record<Language, Dictionary> = {
  hi,
  en,
};

export function getDictionary(language: Language): Dictionary {
  return dictionaries[language] ?? hi;
}

export type { Dictionary };
