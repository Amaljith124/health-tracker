// Short vibrations that confirm what just happened. Used with restraint:
// - select: a choice changed (chips, segmented control, tabs, day switch)
// - tap: a main action started (floating Add button)
// - success / error: a save or load finished (fired by NotificationContext with the toast)
// Never on scroll or typing. Android plays these as light ticks.
import * as Haptics from 'expo-haptics';

export const selectHaptic = (): void => {
  Haptics.selectionAsync().catch(function (err) {
    console.error('[Haptics.selectHaptic] selection failed', err);
  });
};

export const tapHaptic = (): void => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(function (err) {
    console.error('[Haptics.tapHaptic] impact failed', err);
  });
};

export const successHaptic = (): void => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(function (err) {
    console.error('[Haptics.successHaptic] notification failed', err);
  });
};

export const errorHaptic = (): void => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(function (err) {
    console.error('[Haptics.errorHaptic] notification failed', err);
  });
};
