// Asks Android to redraw the home screen widget with fresh numbers. Pages call this after a change
// that affects today's totals or the goal. Also refreshes the lock screen "today" notification
// (device/TodayLive.ts), which shows the same numbers. Does nothing in Expo Go, which has no widget support.
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { renderTodayWidget } from '../widget/renderTodayWidget';
import { isExpoGo } from '../session/User';
import { widgetName } from '../constants/data';
import { refreshTodayLive } from './TodayLive';

export const refreshTodayWidget = (): void => {
  refreshTodayLive();
  if (Platform.OS === 'android' && !isExpoGo()) {
    requestWidgetUpdate({ widgetName: widgetName, renderWidget: (info) => renderTodayWidget(info), widgetNotFound: () => {} })
      .then(() => {
        // widget redrawn (or none placed)
      })
      .catch((error) => console.error('[HomeWidget.refreshTodayWidget] update failed', error));
  } else {
    // no widgets here
  }
};
