// App entry. Starts Expo Router as usual, and registers the home screen widget's task handler so
// Android can ask JS to draw the widget even when the app is closed.
import 'expo-router/entry';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from './src/widget/widgetTaskHandler';

registerWidgetTaskHandler(widgetTaskHandler);
