// Android calls into this headless JS function (no app screen open) when the widget is added, resized,
// or due for its periodic update (updatePeriodMillis in app.json). Clicks with OPEN_APP / OPEN_URI are
// handled natively and never reach here.
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { renderTodayWidget } from './renderTodayWidget';
import { widgetName } from '../constants/data';

export function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetInfo.widgetName === widgetName && props.widgetAction !== 'WIDGET_DELETED' && props.widgetAction !== 'WIDGET_CLICK') {
    return renderTodayWidget(props.widgetInfo)
      .then((widget) => props.renderWidget(widget))
      .catch((error) => console.error('[widgetTaskHandler] render failed', props.widgetAction, error));
  } else {
    // deleted, clicked or unknown widget: nothing to draw
    return Promise.resolve();
  }
}
