import { useCallback, useEffect } from 'react';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const singleSource = require('../../assets/sounds/beep-single.wav');
const doubleSource = require('../../assets/sounds/beep-double.wav');

let singlePlayer: AudioPlayer | null = null;
let doublePlayer: AudioPlayer | null = null;
let audioReady = false;

async function ensurePlayers() {
  if (!audioReady) {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    });
    audioReady = true;
  }
  if (!singlePlayer) {
    singlePlayer = createAudioPlayer(singleSource);
  }
  if (!doublePlayer) {
    doublePlayer = createAudioPlayer(doubleSource);
  }
}

async function play(player: AudioPlayer | null) {
  if (!player) return;
  try {
    await player.seekTo(0);
    player.play();
  } catch {
    // Ignore playback failures (e.g. autoplay restrictions before a gesture).
  }
}

async function haptic(kind: 'light' | 'medium') {
  if (Platform.OS === 'web') return;
  try {
    await Haptics.impactAsync(
      kind === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium
    );
  } catch {
    // Haptics unavailable on some devices / simulators.
  }
}

export function useBeeps() {
  useEffect(() => {
    void ensurePlayers();
    return () => {
      // Keep players alive across screens for low-latency beeps.
    };
  }, []);

  const beepSingle = useCallback(async () => {
    await ensurePlayers();
    await play(singlePlayer);
    await haptic('light');
  }, []);

  const beepDouble = useCallback(async () => {
    await ensurePlayers();
    await play(doublePlayer);
    await haptic('medium');
  }, []);

  return { beepSingle, beepDouble };
}
