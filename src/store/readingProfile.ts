import { validateBirthDate } from '../framework/birthDate';

export type ReadingChapter = 1 | 2 | 3 | 4 | 5;

export interface SavedProfile {
  coreIndex: number;
  month: number | null;
  day: number | null;
  chapter?: ReadingChapter;
}

export function decodeSavedProfile(raw: string | null): SavedProfile | null {
  if (raw === null) return null;
  try {
    const value = JSON.parse(raw) as Partial<SavedProfile> | null;
    const coreIndex = value?.coreIndex;
    if (typeof coreIndex !== 'number' || !Number.isInteger(coreIndex) || coreIndex < 0 || coreIndex > 11) {
      return null;
    }
    const date = validateBirthDate(value?.month, value?.day);
    const chapter = value?.chapter;
    const profile = { coreIndex, month: date?.month ?? null, day: date?.day ?? null };
    return chapter === 1 || chapter === 2 || chapter === 3 || chapter === 4 || chapter === 5
      ? { ...profile, chapter }
      : profile;
  } catch {
    return null;
  }
}
