import { describe, expect, it } from 'vitest';
import { calculateRemainingCaffeine, computeLevels } from './caffeineCalculator';
import {
  calculateCaffeineAmount,
  convertFromOunces,
  convertToOunces,
  getCaffeinePerOunce,
} from '../utils/conversions';
import { validateIntakeTextLine, validateVolumeInput } from '../utils/validators';

describe('caffeine decay', () => {
  it('preserves the dose at intake and halves it every six hours by default', () => {
    expect(calculateRemainingCaffeine(120, 0)).toBe(120);
    expect(calculateRemainingCaffeine(120, 6)).toBe(60);
    expect(calculateRemainingCaffeine(120, 12)).toBe(30);
  });

  it('applies a custom half-life to fractional intervals', () => {
    expect(calculateRemainingCaffeine(100, 2, 4)).toBeCloseTo(70.7107, 4);
  });
});

describe('caffeine chart', () => {
  const now = new Date('2026-01-01T12:00:00Z');

  it('includes both endpoints and zeroes every sample without intakes', () => {
    expect(computeLevels([], now, 1, 30)).toEqual([
      { time: new Date('2026-01-01T11:00:00Z'), level: 0 },
      { time: new Date('2026-01-01T11:30:00Z'), level: 0 },
      { time: now, level: 0 },
    ]);
  });

  it('combines measured servings only from their intake times, without reordering the log', () => {
    const strength = getCaffeinePerOunce(160, 2, 'cup');
    const events = [
      { datetime: '2026-01-01T08:00:00Z', mg: calculateCaffeineAmount(strength, 1, 'cup') },
      { datetime: '2026-01-01T04:00:00Z', mg: calculateCaffeineAmount(strength, 12, 'oz') },
      { datetime: '2026-01-01T13:00:00Z', mg: 200 },
    ];
    const original = structuredClone(events);
    expect(computeLevels(events, now, 8, 240, 4).map(point => point.level))
      .toEqual([120, 140, 70]);
    expect(events).toEqual(original);
  });

  it('carries earlier intakes into the window and rounds after summing', () => {
    const events = [
      { datetime: '2026-01-01T09:00:00Z', mg: 102 },
      { datetime: '2026-01-01T09:00:00Z', mg: 102 },
    ];
    expect(computeLevels(events, now, 1, 60).map(point => point.level))
      .toEqual([161.91, 144.25]);
  });
});

describe('intake entry', () => {
  it('converts a metric serving to fluid ounces and back', () => {
    expect(convertToOunces(250, 'ml')).toBeCloseTo(8.4535, 4);
    expect(convertFromOunces(8.4535, 'ml')).toBeCloseTo(250);
  });

  it.each(['00:00 25', '23:59 12.5'])('accepts %s', line => {
    expect(validateIntakeTextLine(line).isValid).toBe(true);
  });

  it.each(['24:00 80', '08:60 12', '09:00 -5', '12:00 Infinity', '08:00'])(
    'rejects malformed intake %s',
    line => {
      expect(validateIntakeTextLine(line).isValid).toBe(false);
    },
  );

  it('checks precision and limits in the selected volume unit', () => {
    expect(validateVolumeInput('1.125', 'cup').isValid).toBe(false);
    expect(validateVolumeInput(0, 'oz').isValid).toBe(false);
    expect(validateVolumeInput(2, 'gallon').isValid).toBe(true);
    expect(validateVolumeInput(2.01, 'gallon').isValid).toBe(false);
    expect(validateVolumeInput(8, 'quart').isValid).toBe(true);
    expect(validateVolumeInput(8.01, 'quart').isValid).toBe(false);
  });
});
