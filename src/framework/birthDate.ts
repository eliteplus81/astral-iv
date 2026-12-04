export const BIRTH_MONTHS = [
  { value: 1, label: 'January', days: 31 },
  { value: 2, label: 'February', days: 29 },
  { value: 3, label: 'March', days: 31 },
  { value: 4, label: 'April', days: 30 },
  { value: 5, label: 'May', days: 31 },
  { value: 6, label: 'June', days: 30 },
  { value: 7, label: 'July', days: 31 },
  { value: 8, label: 'August', days: 31 },
  { value: 9, label: 'September', days: 30 },
  { value: 10, label: 'October', days: 31 },
  { value: 11, label: 'November', days: 30 },
  { value: 12, label: 'December', days: 31 },
] as const;

export const SAMPLE_BIRTH_DATE = { month: 6, day: 10 };
export const COMPARE_NAME_MAX_LENGTH = 48;

export function validateBirthDate(month: unknown, day: unknown) {
  if (typeof month !== 'number' || !Number.isInteger(month)) return null;
  const maxDays = BIRTH_MONTHS[month - 1]?.days;
  if (!maxDays || typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > maxDays) {
    return null;
  }
  return { month, day };
}
