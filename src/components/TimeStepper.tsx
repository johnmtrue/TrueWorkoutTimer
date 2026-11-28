import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/lib/theme';
import { clampSeconds, formatTime } from '@/lib/format';

type Props = {
  label: string;
  valueSeconds: number;
  onChange: (next: number) => void;
  accent?: string;
  disabled?: boolean;
};

const STEPS = [
  { label: '−10s', delta: -10 },
  { label: '−1s', delta: -1 },
  { label: '+1s', delta: 1 },
  { label: '+10s', delta: 10 },
] as const;

export function TimeStepper({
  label,
  valueSeconds,
  onChange,
  accent = colors.teal,
  disabled = false,
}: Props) {
  return (
    <View style={[styles.wrap, disabled && styles.disabled]} pointerEvents={disabled ? 'none' : 'auto'}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accent }]}>{formatTime(valueSeconds)}</Text>
      <View style={styles.row}>
        {STEPS.map((step) => (
          <Pressable
            key={step.label}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${step.label}`}
            onPress={() => onChange(clampSeconds(valueSeconds + step.delta))}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
          >
            <Text style={styles.chipText}>{step.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.inkMuted,
  },
  value: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    minWidth: 64,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(18, 36, 31, 0.08)',
    alignItems: 'center',
  },
  chipPressed: {
    backgroundColor: colors.tealSoft,
  },
  chipText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 13,
    color: colors.ink,
  },
});
