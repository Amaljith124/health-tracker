// Countdown between sets, floating at the bottom of the screen while it runs. The page owns the end
// time (so it survives re-renders and the app going to the background); this shows what is left,
// lets the person add or remove 15 s or skip, and buzzes once when the rest is over.
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import PressableScale from '../pressableScale/PressableScale';
import useThemedStyles from '../../hooks/useThemedStyles';
import { motion } from '../../styles/theme';
import { restStepSeconds } from '../../constants/data';
import TextCopy from '../../constants/Text';
import { successHaptic } from '../../device/Haptics';
import makeStyles from './restTimerStyles';

type Props = { endAt: number | null; onChange: (endAt: number | null) => void };

// 75 s -> "1:15"
const clock = (seconds: number): string => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

export default function RestTimer({ endAt, onChange }: Props) {
  const styles = useThemedStyles(makeStyles);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (endAt) {
      setNow(Date.now());
      const timer = setInterval(() => setNow(Date.now()), 250);
      return () => clearInterval(timer);
    } else {
      return undefined;
    }
  }, [endAt]);

  const remaining = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : 0;

  useEffect(() => {
    if (endAt && remaining === 0) {
      successHaptic();
      onChange(null);
    } else {
      // still resting, or no timer
    }
  }, [remaining, endAt]);

  if (endAt && remaining > 0) {
    return (
      <Animated.View entering={FadeIn.duration(motion.fast)} exiting={FadeOut.duration(motion.fast)} style={styles.wrap}>
        <View style={styles.bar} accessibilityLiveRegion="polite">
          <Text style={styles.label}>{TextCopy.restTimer.rest}</Text>
          <Text style={styles.time}>{clock(remaining)}</Text>
          <PressableScale style={styles.button} onColor onPress={() => onChange(Math.max(Date.now() + 1000, endAt - restStepSeconds * 1000))}>
            <Text style={styles.buttonText}>{TextCopy.restTimer.less}</Text>
          </PressableScale>
          <PressableScale style={styles.button} onColor onPress={() => onChange(endAt + restStepSeconds * 1000)}>
            <Text style={styles.buttonText}>{TextCopy.restTimer.more}</Text>
          </PressableScale>
          <PressableScale style={styles.button} onColor onPress={() => onChange(null)}>
            <Text style={styles.buttonText}>{TextCopy.restTimer.skip}</Text>
          </PressableScale>
        </View>
      </Animated.View>
    );
  } else {
    return null;
  }
}
