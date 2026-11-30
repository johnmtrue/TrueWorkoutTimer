import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PRE_START_COUNTDOWN_SECONDS,
  type TimerModeId,
  type TimerPhase,
} from '@/constants/modes';

type Options = {
  mode: TimerModeId;
  workSeconds: number;
  restSeconds: number;
  preStartCountdown: boolean;
  onSingleBeep: () => void | Promise<void>;
  onDoubleBeep: () => void | Promise<void>;
};

type Snapshot = {
  phase: TimerPhase;
  remainingMs: number;
  totalMs: number;
  round: number;
  running: boolean;
};

export function useWorkoutTimer({
  mode,
  workSeconds,
  restSeconds,
  preStartCountdown,
  onSingleBeep,
  onDoubleBeep,
}: Options) {
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [remainingMs, setRemainingMs] = useState(workSeconds * 1000);
  const [totalMs, setTotalMs] = useState(workSeconds * 1000);
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false);

  const endAtRef = useRef<number | null>(null);
  const phaseRef = useRef<TimerPhase>('idle');
  const roundRef = useRef(0);
  const runningRef = useRef(false);
  const transitioningRef = useRef(false);
  const workMsRef = useRef(workSeconds * 1000);
  const restMsRef = useRef(restSeconds * 1000);
  const modeRef = useRef(mode);
  const preStartCountdownRef = useRef(preStartCountdown);
  const onSingleBeepRef = useRef(onSingleBeep);
  const onDoubleBeepRef = useRef(onDoubleBeep);
  const lastCountdownSecondRef = useRef<number | null>(null);

  useEffect(() => {
    workMsRef.current = workSeconds * 1000;
    restMsRef.current = restSeconds * 1000;
    modeRef.current = mode;
    preStartCountdownRef.current = preStartCountdown;
    // Re-seat stopped sessions when config changes (including after "done"),
    // so revisiting / deep-linking with new params does not keep stale state.
    if (!runningRef.current) {
      endAtRef.current = null;
      transitioningRef.current = false;
      lastCountdownSecondRef.current = null;
      phaseRef.current = 'idle';
      roundRef.current = 0;
      setPhase('idle');
      setRound(0);
      setRunning(false);
      setRemainingMs(workSeconds * 1000);
      setTotalMs(workSeconds * 1000);
    }
  }, [workSeconds, restSeconds, mode, preStartCountdown]);

  useEffect(() => {
    onSingleBeepRef.current = onSingleBeep;
    onDoubleBeepRef.current = onDoubleBeep;
  }, [onSingleBeep, onDoubleBeep]);

  const applySnapshot = useCallback((next: Partial<Snapshot>) => {
    if (next.phase !== undefined) {
      phaseRef.current = next.phase;
      setPhase(next.phase);
    }
    if (next.remainingMs !== undefined) setRemainingMs(next.remainingMs);
    if (next.totalMs !== undefined) setTotalMs(next.totalMs);
    if (next.round !== undefined) {
      roundRef.current = next.round;
      setRound(next.round);
    }
    if (next.running !== undefined) {
      runningRef.current = next.running;
      setRunning(next.running);
    }
  }, []);

  const beginWork = useCallback(
    async (nextRound: number, playStartBeep: boolean) => {
      const duration = workMsRef.current;
      endAtRef.current = Date.now() + duration;
      lastCountdownSecondRef.current = null;
      applySnapshot({
        phase: 'work',
        remainingMs: duration,
        totalMs: duration,
        round: nextRound,
        running: true,
      });
      if (playStartBeep && modeRef.current === 'interval') {
        await onSingleBeepRef.current();
      }
    },
    [applySnapshot]
  );

  const beginCountdown = useCallback(async () => {
    const duration = PRE_START_COUNTDOWN_SECONDS * 1000;
    endAtRef.current = Date.now() + duration;
    lastCountdownSecondRef.current = PRE_START_COUNTDOWN_SECONDS;
    applySnapshot({
      phase: 'countdown',
      remainingMs: duration,
      totalMs: duration,
      round: 0,
      running: true,
    });
    await onSingleBeepRef.current();
  }, [applySnapshot]);

  const beginRest = useCallback(async () => {
    const duration = restMsRef.current;
    endAtRef.current = Date.now() + duration;
    applySnapshot({
      phase: 'rest',
      remainingMs: duration,
      totalMs: duration,
      running: true,
    });
  }, [applySnapshot]);

  const reset = useCallback(() => {
    endAtRef.current = null;
    lastCountdownSecondRef.current = null;
    applySnapshot({
      phase: 'idle',
      remainingMs: workMsRef.current,
      totalMs: workMsRef.current,
      round: 0,
      running: false,
    });
  }, [applySnapshot]);

  const pause = useCallback(() => {
    if (!runningRef.current || endAtRef.current == null) return;
    const left = Math.max(0, endAtRef.current - Date.now());
    endAtRef.current = null;
    applySnapshot({ remainingMs: left, running: false });
  }, [applySnapshot]);

  const resume = useCallback(() => {
    if (runningRef.current) return;
    if (phaseRef.current === 'idle' || phaseRef.current === 'done') return;
    endAtRef.current = Date.now() + remainingMs;
    applySnapshot({ running: true });
  }, [applySnapshot, remainingMs]);

  const start = useCallback(async () => {
    transitioningRef.current = false;
    if (preStartCountdownRef.current) {
      await beginCountdown();
      return;
    }
    await beginWork(1, true);
  }, [beginCountdown, beginWork]);

  useEffect(() => {
    if (!running) return;

    const tick = () => {
      if (!runningRef.current || endAtRef.current == null || transitioningRef.current) return;
      const left = endAtRef.current - Date.now();
      if (left > 0) {
        setRemainingMs(left);
        if (phaseRef.current === 'countdown') {
          const second = Math.max(1, Math.ceil(left / 1000));
          if (
            lastCountdownSecondRef.current != null &&
            second < lastCountdownSecondRef.current
          ) {
            lastCountdownSecondRef.current = second;
            void onSingleBeepRef.current();
          }
        }
        return;
      }

      setRemainingMs(0);
      transitioningRef.current = true;
      endAtRef.current = null;
      const currentMode = modeRef.current;
      const currentPhase = phaseRef.current;

      void (async () => {
        try {
          if (currentPhase === 'countdown') {
            // Countdown already provided 3-2-1 cues; skip interval start beep.
            await beginWork(1, false);
            return;
          }

          if (currentMode === 'standard') {
            await onDoubleBeepRef.current();
            applySnapshot({ phase: 'done', remainingMs: 0, running: false });
            return;
          }

          if (currentMode === 'repeat') {
            await onDoubleBeepRef.current();
            await beginWork(roundRef.current + 1, false);
            return;
          }

          // interval
          if (currentPhase === 'work') {
            await onDoubleBeepRef.current();
            await beginRest();
            return;
          }

          if (currentPhase === 'rest') {
            await beginWork(roundRef.current + 1, true);
          }
        } finally {
          transitioningRef.current = false;
        }
      })();
    };

    tick();
    const id = setInterval(tick, 50);
    return () => clearInterval(id);
  }, [running, applySnapshot, beginRest, beginWork]);

  const progress = totalMs > 0 ? 1 - remainingMs / totalMs : 0;

  return {
    phase,
    remainingMs,
    totalMs,
    round,
    running,
    progress,
    start,
    pause,
    resume,
    reset,
  };
}
