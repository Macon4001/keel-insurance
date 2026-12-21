import { describe, expect, it } from 'vitest';
import { WATERLINE_STEPS, stepState } from './waterline-steps';

describe('waterline', () => {
  it('has the five steps, in order', () => {
    expect(WATERLINE_STEPS).toEqual(['Your trade', 'Your business', 'Cover', 'Premises and team', 'Your quote']);
  });

  it('marks earlier steps done, the current one current, and the rest to do', () => {
    expect(WATERLINE_STEPS.map((_, i) => stepState(i, 2))).toEqual(['done', 'done', 'current', 'todo', 'todo']);
    expect(WATERLINE_STEPS.map((_, i) => stepState(i, 0))).toEqual(['current', 'todo', 'todo', 'todo', 'todo']);
  });
});
