import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ControlBar } from '@/components/ControlBar';
import { TimerRing } from '@/components/TimerRing';
import { APP_NAME } from '@/constants/app';
import { getMode, type TimerModeId } from '@/constants/modes';
import { useBeeps } from '@/hooks/useBeeps';
import { useWorkoutTimer } from '@/hooks/useWorkoutTimer';
import { formatTime } from '@/lib/format';
import { colors, spacing } from '@/lib/theme';

function asMode(value: string | string[] | undefined): TimerModeId {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === 'standard' || raw === 'repeat' || raw === 'interval') return raw;
  return 'standard';
}

function asSeconds(value: string | string[] | undefined, fallback: number): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.round(parsed);
}

function asFlag(value: string | string[] | undefined, fallback: boolean): boolean {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false') return false;
  return fallback;
}

type SessionProps = {
  modeId: TimerModeId;
  workSeconds: number;
  restSeconds: number;
  preStartCountdown: boolean;
};

function TimerSession({ modeId, workSeconds, restSeconds, preStartCountdown }: SessionProps) {
  const mode = getMode(modeId);
  const { beepSingle, beepDouble } = useBeeps();

  const timer = useWorkoutTimer({
    mode: modeId,
    workSeconds,
    restSeconds,
    preStartCountdown,
    onSingleBeep: beepSingle,
    onDoubleBeep: beepDouble,
  });

  useEffect(() => {
    void activateKeepAwakeAsync('trueworkouttimer-timer').catch(() => {
      // Web may deny Screen Wake Lock; timer should still run without it.
    });
    return () => {
      void deactivateKeepAwake('trueworkouttimer-timer');
    };
  }, []);

  const phaseLabel = useMemo(() => {
    if (timer.phase === 'done') return 'Complete';
    if (timer.phase === 'countdown') return 'Get ready';
    if (timer.phase === 'rest') return 'Rest';
    if (timer.phase === 'work') return modeId === 'standard' ? 'Counting' : 'Work';
    return 'Ready';
  }, [timer.phase, modeId]);

  const meta = useMemo(() => {
    if (timer.phase === 'countdown') {
      return 'Starting in a moment';
    }
    if (modeId === 'standard') {
      return `Ends at ${formatTime(workSeconds)}`;
    }
    if (modeId === 'repeat') {
      return timer.round > 0 ? `Round ${timer.round}` : `Repeats every ${formatTime(workSeconds)}`;
    }
    if (timer.phase === 'rest') {
      return `Round ${timer.round} · Rest ${formatTime(restSeconds)}`;
    }
    return timer.round > 0
      ? `Round ${timer.round} · Work ${formatTime(workSeconds)}`
      : `Work ${formatTime(workSeconds)} · Rest ${formatTime(restSeconds)}`;
  }, [modeId, workSeconds, restSeconds, timer.round, timer.phase]);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={
          timer.phase === 'rest'
            ? ['#D9E8F2', '#C5D6CF', '#E8F3EF']
            : timer.phase === 'countdown'
              ? ['#D7EBE4', '#C5D6CF', '#CBDDE6']
              : ['#F3E6D8', '#D5E4DD', '#CBDDE6']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to modes"
            onPress={() => {
              timer.reset();
              router.replace('/');
            }}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <Text style={styles.backText}>Modes</Text>
          </Pressable>
          <Text style={styles.modeTitle}>{mode.title}</Text>
          <View style={styles.backSpacer} />
        </View>

        <View style={styles.center}>
          <Text style={styles.brand}>{APP_NAME}</Text>
          <TimerRing
            remainingMs={timer.remainingMs}
            progress={timer.progress}
            phase={timer.phase}
            label={phaseLabel}
            running={timer.running}
          />
          <Text style={styles.meta}>{meta}</Text>
          {timer.phase === 'done' ? (
            <Text style={styles.doneNote}>Timer finished. Reset to run again.</Text>
          ) : null}
        </View>

        <View style={styles.bottom}>
          <ControlBar
            running={timer.running}
            canStart={workSeconds > 0}
            phaseIdleOrDone={timer.phase === 'idle' || timer.phase === 'done'}
            onStart={() => void timer.start()}
            onPause={timer.pause}
            onResume={timer.resume}
            onReset={timer.reset}
          />
          <Text style={styles.cue}>
            {timer.phase === 'countdown' && '3 · 2 · 1 then the workout begins.'}
            {timer.phase !== 'countdown' && modeId === 'standard' && 'Double beep when time is up.'}
            {timer.phase !== 'countdown' &&
              modeId === 'repeat' &&
              'Double beep at the end of every round.'}
            {timer.phase !== 'countdown' &&
              modeId === 'interval' &&
              'Single beep starts work. Double beep ends work and starts rest.'}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

export default function TimerScreen() {
  const params = useLocalSearchParams<{
    mode?: string;
    work?: string;
    rest?: string;
    countdown?: string;
  }>();
  const modeId = asMode(params.mode);
  const mode = getMode(modeId);
  const workSeconds = asSeconds(params.work, mode.defaultWorkSeconds);
  const restSeconds = asSeconds(params.rest, mode.defaultRestSeconds ?? 20);
  const preStartCountdown = asFlag(params.countdown, true);

  return (
    <TimerSession
      key={`${modeId}-${workSeconds}-${restSeconds}-${preStartCountdown ? 1 : 0}`}
      modeId={modeId}
      workSeconds={workSeconds}
      restSeconds={restSeconds}
      preStartCountdown={preStartCountdown}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    justifyContent: 'space-between',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  back: {
    minWidth: 72,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 249, 247, 0.8)',
  },
  backSpacer: {
    minWidth: 72,
  },
  backText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    color: colors.ink,
  },
  modeTitle: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    color: colors.ink,
    letterSpacing: 0.5,
  },
  center: {
    alignItems: 'center',
    gap: spacing.md,
  },
  brand: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 34,
    color: colors.ink,
    letterSpacing: 1,
    opacity: 0.9,
  },
  meta: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 15,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  doneNote: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    color: colors.teal,
  },
  bottom: {
    gap: spacing.md,
  },
  cue: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
