import AsyncStorage from '@react-native-async-storage/async-storage';
import { clampSeconds } from '@/lib/format';
import { getMode, type TimerModeId } from '@/constants/modes';

const STORAGE_KEY = 'trueworkouttimer.settings.v1';

export type TimerPreferences = {
  modeId: TimerModeId;
  workSeconds: number;
  restSeconds: number;
  preStartCountdown: boolean;
};

export const DEFAULT_PREFERENCES: TimerPreferences = {
  modeId: 'interval',
  workSeconds: 40,
  restSeconds: 20,
  preStartCountdown: true,
};

function asModeId(value: unknown): TimerModeId | null {
  if (value === 'standard' || value === 'repeat' || value === 'interval') return value;
  return null;
}

export function normalizePreferences(raw: unknown): TimerPreferences {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFERENCES };

  const record = raw as Record<string, unknown>;
  const modeId = asModeId(record.modeId) ?? DEFAULT_PREFERENCES.modeId;
  const mode = getMode(modeId);

  const workRaw = Number(record.workSeconds);
  const restRaw = Number(record.restSeconds);

  return {
    modeId,
    workSeconds: Number.isFinite(workRaw)
      ? clampSeconds(workRaw)
      : mode.defaultWorkSeconds,
    restSeconds: Number.isFinite(restRaw)
      ? clampSeconds(restRaw)
      : (mode.defaultRestSeconds ?? DEFAULT_PREFERENCES.restSeconds),
    // Default enabled; only an explicit false disables it.
    preStartCountdown: record.preStartCountdown === false ? false : true,
  };
}

export async function loadPreferences(): Promise<TimerPreferences> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return normalizePreferences(JSON.parse(raw) as unknown);
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export async function savePreferences(prefs: TimerPreferences): Promise<void> {
  const normalized = normalizePreferences(prefs);
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore persistence failures; in-memory UI still works.
  }
}
