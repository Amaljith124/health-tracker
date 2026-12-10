// The home screen widget's layout. This is NOT a React Native view: react-native-android-widget turns
// these Widget primitives (FlexWidget, TextWidget) into Android RemoteViews, the only kind of UI a
// launcher can show. So there is no state, no hooks and no animation here; it is redrawn from data
// each time (see renderTodayWidget.tsx).
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { ColorProp } from 'react-native-android-widget';
import { Palette } from '../constants/Colors';
import TextCopy from '../constants/Text';

type Props = {
  colors: Palette;
  calories: number;
  meals: number;
  workoutMin: number;
  goalText: string;
  goodStatus: boolean;
  progress: number | null;
};

// Widget colours must be plain hex strings; the palettes already are.
const hex = (value: string): ColorProp => value as ColorProp;

export default function TodayWidget({ colors, calories, meals, workoutMin, goalText, goodStatus, progress }: Props) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: hex(colors.surface),
        borderRadius: 24,
        padding: 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: 'match_parent' }}>
        <TextWidget text={TextCopy.widget.today} style={{ fontSize: 13, fontWeight: '700', color: hex(colors.textMuted) }} />
        <TextWidget
          text={meals + ' ' + TextCopy.widget.meals + '  ·  ' + workoutMin + ' ' + TextCopy.common.min}
          style={{ fontSize: 12, color: hex(colors.textMuted) }}
        />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <TextWidget text={String(Math.round(calories))} style={{ fontSize: 34, fontWeight: '800', color: hex(colors.text) }} />
        <TextWidget text={' ' + TextCopy.common.kcal} style={{ fontSize: 15, fontWeight: '600', color: hex(colors.textMuted) }} />
      </FlexWidget>
      <TextWidget text={goalText} style={{ fontSize: 13, fontWeight: '600', color: hex(goodStatus ? colors.primary : colors.accent) }} />
      {progress !== null ? (
        <FlexWidget style={{ height: 6, width: 'match_parent', backgroundColor: hex(colors.surfaceAlt), borderRadius: 3, flexDirection: 'row' }}>
          <FlexWidget style={{ height: 6, flex: Math.max(progress, 0.01), backgroundColor: hex(goodStatus ? colors.primary : colors.accent), borderRadius: 3 }} />
          <FlexWidget style={{ height: 6, flex: Math.max(1 - progress, 0.01) }} />
        </FlexWidget>
      ) : null}
      <FlexWidget
        clickAction="OPEN_URI"
        clickActionData={{ uri: 'healthtracker://edit-meal' }}
        style={{ backgroundColor: hex(colors.primary), borderRadius: 999, paddingVertical: 8, paddingHorizontal: 16, alignItems: 'center', width: 'match_parent' }}
      >
        <TextWidget text={'+  ' + TextCopy.widget.addMeal} style={{ fontSize: 14, fontWeight: '700', color: hex(colors.onPrimary) }} />
      </FlexWidget>
    </FlexWidget>
  );
}
