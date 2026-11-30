import { Pressable, Text, View } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useWorkoutTimer } from '@/hooks/useWorkoutTimer';
import type { TimerModeId } from '@/constants/modes';

type SetupOptions = {
  mode?: TimerModeId;
  workSeconds?: number;
  restSeconds?: number;
  preStartCountdown?: boolean;
};

type HostProps = SetupOptions & {
  onSingleBeep: () => Promise<void>;
  onDoubleBeep: () => Promise<void>;
};

function TimerHost({
  mode = 'standard',
  workSeconds = 2,
  restSeconds = 1,
  preStartCountdown = false,
  onSingleBeep,
  onDoubleBeep,
}: HostProps) {
  const timer = useWorkoutTimer({
    mode,
    workSeconds,
    restSeconds,
    preStartCountdown,
    onSingleBeep,
    onDoubleBeep,
  });

  return (
    <View>
      <Text testID="phase">{timer.phase}</Text>
      <Text testID="round">{String(timer.round)}</Text>
      <Text testID="running">{timer.running ? '1' : '0'}</Text>
      <Text testID="remaining">{String(Math.round(timer.remainingMs))}</Text>
      <Pressable
        testID="start"
        accessibilityRole="button"
        onPress={() => {
          void timer.start();
        }}
      />
      <Pressable testID="pause" accessibilityRole="button" onPress={timer.pause} />
      <Pressable testID="resume" accessibilityRole="button" onPress={timer.resume} />
      <Pressable testID="reset" accessibilityRole="button" onPress={timer.reset} />
    </View>
  );
}

function read(testID: string): string {
  return String(screen.getByTestId(testID).props.children);
}

describe('useWorkoutTimer', () => {
  const onSingleBeep = jest.fn(async () => undefined);
  const onDoubleBeep = jest.fn(async () => undefined);

  beforeEach(() => {
    onSingleBeep.mockClear();
    onDoubleBeep.mockClear();
  });

  async function setup(options: SetupOptions = {}) {
    await render(
      <TimerHost {...options} onSingleBeep={onSingleBeep} onDoubleBeep={onDoubleBeep} />
    );
  }

  test('standard mode runs to done and double-beeps', async () => {
    await setup({ mode: 'standard', workSeconds: 1 });

    fireEvent.press(screen.getByTestId('start'));

    await waitFor(() => {
      expect(read('phase')).toBe('work');
      expect(read('running')).toBe('1');
      expect(read('round')).toBe('1');
    });

    await waitFor(
      () => {
        expect(read('phase')).toBe('done');
      },
      { timeout: 3000 }
    );

    expect(read('running')).toBe('0');
    expect(onDoubleBeep).toHaveBeenCalledTimes(1);
  });

  test('repeat mode starts the next round after a double beep', async () => {
    await setup({ mode: 'repeat', workSeconds: 1 });

    fireEvent.press(screen.getByTestId('start'));

    await waitFor(() => {
      expect(read('round')).toBe('1');
    });

    await waitFor(
      () => {
        expect(read('round')).toBe('2');
      },
      { timeout: 3000 }
    );

    expect(read('phase')).toBe('work');
    expect(read('running')).toBe('1');
    expect(onDoubleBeep).toHaveBeenCalledTimes(1);
  });

  test('interval mode transitions work → rest → next work', async () => {
    await setup({
      mode: 'interval',
      workSeconds: 1,
      restSeconds: 1,
    });

    fireEvent.press(screen.getByTestId('start'));

    await waitFor(() => {
      expect(read('phase')).toBe('work');
      expect(read('round')).toBe('1');
    });
    expect(onSingleBeep).toHaveBeenCalledTimes(1);

    await waitFor(
      () => {
        expect(read('phase')).toBe('rest');
      },
      { timeout: 3000 }
    );
    expect(onDoubleBeep).toHaveBeenCalledTimes(1);

    await waitFor(
      () => {
        expect(read('phase')).toBe('work');
        expect(read('round')).toBe('2');
      },
      { timeout: 3000 }
    );
    expect(onSingleBeep).toHaveBeenCalledTimes(2);
  });

  test('pre-start countdown runs before work and beeps each second', async () => {
    await setup({
      mode: 'standard',
      workSeconds: 1,
      preStartCountdown: true,
    });

    fireEvent.press(screen.getByTestId('start'));

    await waitFor(() => {
      expect(read('phase')).toBe('countdown');
      expect(read('running')).toBe('1');
    });
    expect(onSingleBeep).toHaveBeenCalledTimes(1);

    await waitFor(
      () => {
        expect(onSingleBeep.mock.calls.length).toBeGreaterThanOrEqual(3);
      },
      { timeout: 3500 }
    );

    await waitFor(
      () => {
        expect(read('phase')).toBe('work');
      },
      { timeout: 4500 }
    );
    expect(read('round')).toBe('1');
  });

  test('pause and resume preserve remaining time', async () => {
    await setup({ mode: 'standard', workSeconds: 4 });

    fireEvent.press(screen.getByTestId('start'));

    await waitFor(() => {
      expect(read('phase')).toBe('work');
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 800));
    });

    const beforePause = Number(read('remaining'));
    expect(beforePause).toBeLessThan(4000);
    expect(beforePause).toBeGreaterThan(2500);

    await act(async () => {
      fireEvent.press(screen.getByTestId('pause'));
    });
    await waitFor(() => {
      expect(read('running')).toBe('0');
    });
    const pausedAt = Number(read('remaining'));

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
    });
    expect(Number(read('remaining'))).toBe(pausedAt);

    await act(async () => {
      fireEvent.press(screen.getByTestId('resume'));
    });
    await waitFor(() => {
      expect(read('running')).toBe('1');
      expect(read('phase')).toBe('work');
    });

    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 400));
    });
    expect(Number(read('remaining'))).toBeLessThan(pausedAt);
  });

  test('reset returns to idle ready state', async () => {
    await setup({ mode: 'standard', workSeconds: 3 });

    fireEvent.press(screen.getByTestId('start'));
    await waitFor(() => {
      expect(read('phase')).toBe('work');
    });

    await act(async () => {
      fireEvent.press(screen.getByTestId('reset'));
    });

    await waitFor(() => {
      expect(read('phase')).toBe('idle');
      expect(read('running')).toBe('0');
      expect(read('round')).toBe('0');
      expect(Number(read('remaining'))).toBe(3000);
    });
  });
});
