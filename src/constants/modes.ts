export type TimerModeId = 'standard' | 'repeat' | 'interval';

export type TimerPhase = 'idle' | 'countdown' | 'work' | 'rest' | 'done';

/** Fixed pre-start countdown length when the option is enabled. */
export const PRE_START_COUNTDOWN_SECONDS = 3;

export type ModeDefinition = {
  id: TimerModeId;
  title: string;
  subtitle: string;
  detail: string;
  defaultWorkSeconds: number;
  defaultRestSeconds?: number;
};

export const MODES: ModeDefinition[] = [
  {
    id: 'standard',
    title: 'Standard',
    subtitle: 'Count down once',
    detail: 'Runs to zero and stops. One clean finish.',
    defaultWorkSeconds: 60,
  },
  {
    id: 'repeat',
    title: 'Repeat',
    subtitle: 'Same interval forever',
    detail: 'Double beep when each round ends, then starts again.',
    defaultWorkSeconds: 45,
  },
  {
    id: 'interval',
    title: 'Work / Rest',
    subtitle: 'Intervals with recovery',
    detail: 'Single beep to start work, double beep to rest, then repeat.',
    defaultWorkSeconds: 40,
    defaultRestSeconds: 20,
  },
];

export function getMode(id: TimerModeId): ModeDefinition {
  const mode = MODES.find((item) => item.id === id);
  if (!mode) {
    throw new Error(`Unknown mode: ${id}`);
  }
  return mode;
}
