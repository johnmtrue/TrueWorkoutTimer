import { DEFAULT_PREFERENCES, normalizePreferences } from '@/lib/preferences';

describe('normalizePreferences', () => {
  test('returns defaults for invalid input', () => {
    expect(normalizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(normalizePreferences('nope')).toEqual(DEFAULT_PREFERENCES);
  });

  test('keeps pre-start countdown enabled unless explicitly false', () => {
    expect(
      normalizePreferences({
        modeId: 'standard',
        workSeconds: 30,
        restSeconds: 10,
      }).preStartCountdown
    ).toBe(true);

    expect(
      normalizePreferences({
        modeId: 'standard',
        workSeconds: 30,
        restSeconds: 10,
        preStartCountdown: false,
      }).preStartCountdown
    ).toBe(false);
  });

  test('clamps durations and validates mode', () => {
    const prefs = normalizePreferences({
      modeId: 'bogus',
      workSeconds: 0,
      restSeconds: 999999,
      preStartCountdown: true,
    });

    expect(prefs.modeId).toBe('interval');
    expect(prefs.workSeconds).toBe(1);
    expect(prefs.restSeconds).toBeLessThanOrEqual(99 * 60 + 59);
  });
});
