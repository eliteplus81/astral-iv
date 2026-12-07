import exercises from './signExercises.json';

export interface SignExercise {
  sign: string;
  title: string;
  premise: string;
  goal: string;
  checks: readonly string[];
  balanceFocus: readonly string[];
  action: string;
  review: string;
  source: { credit: string; url: string; application: string };
}

// Indexed by outward sign; either balance check can be done first.
export const SIGN_EXERCISES: readonly SignExercise[] = exercises;
