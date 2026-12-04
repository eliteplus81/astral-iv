import { validateBirthDate } from '../framework/birthDate';

export interface SavedProfile {
  coreIndex: number;
  month: number | null;
  day: number | null;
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
    return { coreIndex, month: date?.month ?? null, day: date?.day ?? null };
  } catch {
    return null;
  }
}
