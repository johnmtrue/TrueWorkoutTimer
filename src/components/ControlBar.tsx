import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/lib/theme';

type Props = {
  running: boolean;
  canStart: boolean;
  phaseIdleOrDone: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
};

export function ControlBar({
  running,
  canStart,
  phaseIdleOrDone,
  onStart,
  onPause,
  onResume,
  onReset,
}: Props) {
  const primaryLabel = phaseIdleOrDone ? 'Start' : running ? 'Pause' : 'Resume';
  const onPrimary = phaseIdleOrDone ? onStart : running ? onPause : onResume;

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reset timer"
        onPress={onReset}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
      >
        <Text style={styles.secondaryText}>Reset</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={primaryLabel}
        disabled={!canStart && phaseIdleOrDone}
        onPress={onPrimary}
        style={({ pressed }) => [
          styles.primary,
          (!canStart && phaseIdleOrDone) && styles.primaryDisabled,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.primaryText}>{primaryLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondary: {
    flex: 1,
    minHeight: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(18, 36, 31, 0.1)',
  },
  secondaryText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    color: colors.ink,
  },
  primary: {
    flex: 1.4,
    minHeight: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  primaryDisabled: {
    opacity: 0.45,
  },
  primaryText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    color: colors.white,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
});
