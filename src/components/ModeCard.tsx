import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ModeDefinition } from '@/constants/modes';
import { colors, spacing } from '@/lib/theme';

type Props = {
  mode: ModeDefinition;
  selected: boolean;
  onPress: () => void;
};

export function ModeCard({ mode, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.top}>
        <Text style={[styles.title, selected && styles.titleSelected]}>{mode.title}</Text>
        <View style={[styles.dot, selected && styles.dotSelected]} />
      </View>
      <Text style={[styles.subtitle, selected && styles.subtitleSelected]}>{mode.subtitle}</Text>
      <Text style={[styles.detail, selected && styles.detailSelected]}>{mode.detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: 18,
    backgroundColor: 'rgba(244, 249, 247, 0.72)',
    borderWidth: 1.5,
    borderColor: 'transparent',
    gap: 6,
  },
  cardSelected: {
    backgroundColor: colors.ink,
    borderColor: colors.accent,
  },
  cardPressed: {
    transform: [{ scale: 0.985 }],
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 28,
    letterSpacing: 0.5,
    color: colors.ink,
  },
  titleSelected: {
    color: colors.white,
  },
  subtitle: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    color: colors.teal,
  },
  subtitleSelected: {
    color: colors.accentSoft,
  },
  detail: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMuted,
  },
  detailSelected: {
    color: 'rgba(255,255,255,0.78)',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.bgDeep,
  },
  dotSelected: {
    backgroundColor: colors.accent,
  },
});
