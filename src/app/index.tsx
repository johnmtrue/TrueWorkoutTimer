import { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ModeCard } from '@/components/ModeCard';
import { TimeStepper } from '@/components/TimeStepper';
import { APP_NAME } from '@/constants/app';
import { MODES, PRE_START_COUNTDOWN_SECONDS } from '@/constants/modes';
import { useTimerPreferences } from '@/hooks/useTimerPreferences';
import { exitApp } from '@/lib/exitApp';
import { colors, spacing } from '@/lib/theme';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  const {
    modeId,
    workSeconds,
    restSeconds,
    preStartCountdown,
    setWorkSeconds,
    setRestSeconds,
    setPreStartCountdown,
    selectMode,
  } = useTimerPreferences();

  const mode = useMemo(() => MODES.find((item) => item.id === modeId)!, [modeId]);

  const start = () => {
    router.push({
      pathname: '/timer',
      params: {
        mode: modeId,
        work: String(workSeconds),
        rest: String(restSeconds),
        countdown: preStartCountdown ? '1' : '0',
      },
    });
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#E8F3EF', '#D5E4DD', '#CBDDE6']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.blobA} />
      <View style={styles.blobB} />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={[styles.content, wide && styles.contentWide]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <Text style={styles.brand}>{APP_NAME}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Exit app"
                onPress={exitApp}
                style={({ pressed }) => [styles.exitButton, pressed && styles.ctaPressed]}
              >
                <Text style={styles.exitButtonText}>Exit</Text>
              </Pressable>
            </View>
            <Text style={styles.tagline}>
              Workout timers with clear beep cues for every round.
            </Text>
          </View>

          <View style={[styles.main, wide && styles.mainWide]}>
            <View style={[styles.column, wide && styles.columnHalf]}>
              <Text style={styles.sectionLabel}>Timer mode</Text>
              <View style={styles.modeList}>
                {MODES.map((item) => (
                  <ModeCard
                    key={item.id}
                    mode={item}
                    selected={item.id === modeId}
                    onPress={() => {
                      selectMode(item.id, {
                        workSeconds: item.defaultWorkSeconds,
                        restSeconds: item.defaultRestSeconds,
                      });
                    }}
                  />
                ))}
              </View>
            </View>

            <View style={[styles.column, wide && styles.columnHalf]}>
              <Text style={styles.sectionLabel}>Durations</Text>
              <View style={styles.settingsCard}>
                <TimeStepper
                  label={modeId === 'standard' ? 'Duration' : 'Work'}
                  valueSeconds={workSeconds}
                  onChange={setWorkSeconds}
                  accent={colors.accent}
                />
                {modeId === 'interval' ? (
                  <TimeStepper
                    label="Rest"
                    valueSeconds={restSeconds}
                    onChange={setRestSeconds}
                    accent={colors.rest}
                  />
                ) : null}
                <Text style={styles.hint}>{mode.detail}</Text>
              </View>

              <Text style={styles.sectionLabel}>Options</Text>
              <View style={styles.settingsCard}>
                <View style={styles.optionRow}>
                  <View style={styles.optionCopy}>
                    <Text style={styles.optionTitle}>Pre-start countdown</Text>
                    <Text style={styles.optionHint}>
                      {PRE_START_COUNTDOWN_SECONDS}-second 3 · 2 · 1 before work begins
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Pre-start countdown"
                    value={preStartCountdown}
                    onValueChange={setPreStartCountdown}
                    trackColor={{ false: 'rgba(18, 36, 31, 0.18)', true: colors.tealSoft }}
                    thumbColor={preStartCountdown ? colors.teal : colors.surface}
                  />
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open timer"
                onPress={start}
                style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
              >
                <Text style={styles.ctaText}>Open timer</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  blobA: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: 'rgba(232, 93, 4, 0.16)',
    top: -60,
    right: -40,
  },
  blobB: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: 'rgba(27, 107, 90, 0.18)',
    bottom: -80,
    left: -90,
  },
  safe: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  contentWide: {
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    gap: spacing.sm,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  brand: {
    flex: 1,
    fontFamily: 'BebasNeue_400Regular',
    fontSize: 64,
    lineHeight: 64,
    color: colors.ink,
    letterSpacing: 1,
  },
  exitButton: {
    marginTop: 8,
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(18, 36, 31, 0.12)',
  },
  exitButtonText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 14,
    color: colors.ink,
  },
  tagline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 17,
    lineHeight: 26,
    color: colors.inkMuted,
    maxWidth: 360,
  },
  main: {
    gap: spacing.xl,
  },
  mainWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    gap: spacing.md,
  },
  columnHalf: {
    flex: 1,
  },
  sectionLabel: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 13,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkMuted,
  },
  modeList: {
    gap: spacing.sm,
  },
  settingsCard: {
    borderRadius: 22,
    padding: spacing.lg,
    backgroundColor: 'rgba(244, 249, 247, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(18, 36, 31, 0.06)',
    gap: spacing.lg,
  },
  hint: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkMuted,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  optionCopy: {
    flex: 1,
    gap: 4,
  },
  optionTitle: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 16,
    color: colors.ink,
  },
  optionHint: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkMuted,
  },
  cta: {
    minHeight: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  ctaPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  ctaText: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 17,
    color: colors.white,
  },
});
