export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function clampSeconds(value: number, min = 1, max = 99 * 60 + 59): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}
