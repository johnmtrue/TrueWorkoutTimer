import { useEffect, useState } from 'react';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  savePreferences,
  type TimerPreferences,
} from '@/lib/preferences';
import type { TimerModeId } from '@/constants/modes';

export function useTimerPreferences() {
  const [prefs, setPrefs] = useState<TimerPreferences>(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void loadPreferences().then((loaded) => {
      if (!active) return;
      setPrefs(loaded);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void savePreferences(prefs);
  }, [prefs, ready]);

  const setModeId = (modeId: TimerModeId) => {
    setPrefs((current) => ({ ...current, modeId }));
  };

  const setWorkSeconds = (workSeconds: number) => {
    setPrefs((current) => ({ ...current, workSeconds }));
  };

  const setRestSeconds = (restSeconds: number) => {
    setPrefs((current) => ({ ...current, restSeconds }));
  };

  const setPreStartCountdown = (preStartCountdown: boolean) => {
    setPrefs((current) => ({ ...current, preStartCountdown }));
  };

  const selectMode = (
    modeId: TimerModeId,
    defaults: { workSeconds: number; restSeconds?: number }
  ) => {
    setPrefs((current) => ({
      ...current,
      modeId,
      workSeconds: defaults.workSeconds,
      restSeconds: defaults.restSeconds ?? current.restSeconds,
    }));
  };

  return {
    ready,
    modeId: prefs.modeId,
    workSeconds: prefs.workSeconds,
    restSeconds: prefs.restSeconds,
    preStartCountdown: prefs.preStartCountdown,
    setModeId,
    setWorkSeconds,
    setRestSeconds,
    setPreStartCountdown,
    selectMode,
  };
}
