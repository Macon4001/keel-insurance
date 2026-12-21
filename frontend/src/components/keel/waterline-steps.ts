/** The five steps of the quote, as the waterline names them. */
export const WATERLINE_STEPS = ['Your trade', 'Your business', 'Cover', 'Premises and team', 'Your quote'] as const;

export type WaterlineStep = 0 | 1 | 2 | 3 | 4;
export type StepState = 'done' | 'current' | 'todo';

export function stepState(step: number, current: WaterlineStep): StepState {
  if (step < current) return 'done';
  return step === current ? 'current' : 'todo';
}
