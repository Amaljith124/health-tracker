// JS side of the workout-live native module (Android only). Returns null where the native code is
// missing (Expo Go, web), so callers can skip it.
import { requireOptionalNativeModule } from 'expo';

type WorkoutLiveModule = {
  show(title: string, text: string, endAt: number, done: number, total: number, channelName: string): void;
  hide(): void;
  showToday(title: string, text: string, percent: number, channelName: string): void;
  hideToday(): void;
};

export default requireOptionalNativeModule<WorkoutLiveModule>('WorkoutLive');
