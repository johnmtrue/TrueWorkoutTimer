import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/lib/theme';
import { formatTime } from '@/lib/format';
import type { TimerPhase } from '@/constants/modes';

type Props = {
  remainingMs: number;
  progress: number;
  phase: TimerPhase;
  label: string;
  running: boolean;
};

function phaseColor(phase: TimerPhase): string {
  if (phase === 'rest') return colors.rest;
  if (phase === 'countdown') return colors.teal;
  if (phase === 'done') return colors.teal;
  return colors.accent;
}

export function TimerRing({ remainingMs, progress, phase, label, running }: Props) {
  const accent = phaseColor(phase);
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!running) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.035, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [running, pulse]);

  const widthPct = `${Math.max(0, Math.min(100, progress * 100))}%` as `${number}%`;

  return (
    <Animated.View style={[styles.wrap, { transform: [{ scale: pulse }] }]}>
      <View style={[styles.dial, { borderColor: accent }]}>
        <Text style={[styles.phase, { color: accent }]}>{label}</Text>
        <Text style={styles.time}>{formatTime(remainingMs / 1000)}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: widthPct, backgroundColor: accent }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dial: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    borderWidth: 3,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: 'center',
    backgroundColor: 'rgba(244, 249, 247, 0.78)',
    gap: 10,
  },
  phase: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  time: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 96,
    lineHeight: 100,
    color: colors.ink,
    letterSpacing: 2,
  },
  track: {
    marginTop: 8,
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.ringTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
