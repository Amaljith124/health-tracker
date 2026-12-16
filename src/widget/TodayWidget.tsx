// The home screen widget's layout. This is NOT a React Native view: react-native-android-widget turns
// these Widget primitives (FlexWidget, TextWidget) into Android RemoteViews, the only kind of UI a
// launcher can show. So there is no state, no hooks and no animation here; it is redrawn from data
// each time (see renderTodayWidget.tsx).
// The layout adapts to the size the person resized it to:
// - strip (1 row tall, any width): one line, "820 kcal  ·  62 g protein  ·  780 kcal left"
// - mini  (1 column wide): the number only
// - tiny  (about 2x1): calories and the goal line only
// - small (about 2x2 / 3x1): adds protein and the progress bar
// - full  (4x2 and up): adds meals / workout minutes and the "Add meal" button
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { ColorProp } from 'react-native-android-widget';
import { widgetGlass } from '../constants/Colors';
import TextCopy from '../constants/Text';

export type WidgetSize = 'mini' | 'strip' | 'tiny' | 'small' | 'full';

type Props = {
  size: WidgetSize;
  calories: number;
  protein: number;
  meals: number;
  workoutMin: number;
  goalText: string;
  goodStatus: boolean;
  progress: number | null;
};

const glass = (value: string): ColorProp => value as ColorProp;

export default function TodayWidget({ size, calories, protein, meals, workoutMin, goalText, goodStatus, progress }: Props) {
  const statusColor = glass(goodStatus ? widgetGlass.good : widgetGlass.warn);
  const proteinText = Math.round(protein) + ' ' + TextCopy.macros.g + ' ' + TextCopy.macros.proteinShort;
  if (size === 'mini' || size === 'strip') {
    return (
      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: glass(widgetGlass.background),
          borderColor: glass(widgetGlass.border),
          borderWidth: 1,
          borderRadius: 999,
          paddingHorizontal: size === 'mini' ? 6 : 16,
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <TextWidget text={String(Math.round(calories))} style={{ fontSize: 18, fontWeight: '800', color: glass(widgetGlass.text) }} />
        <TextWidget text={' ' + TextCopy.common.kcal} style={{ fontSize: 12, fontWeight: '600', color: glass(widgetGlass.textMuted) }} />
        {size === 'strip' ? (
          <TextWidget
            text={'   ·   ' + proteinText}
            maxLines={1}
            style={{ fontSize: 13, fontWeight: '700', color: glass(widgetGlass.protein) }}
          />
        ) : null}
        {size === 'strip' ? (
          <TextWidget
            text={'   ·   ' + goalText}
            maxLines={1}
            truncate="END"
            style={{ fontSize: 13, fontWeight: '600', color: statusColor }}
          />
        ) : null}
      </FlexWidget>
    );
  } else {
    // tiny, small and full share the card layout below
  }
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: glass(widgetGlass.background),
        borderColor: glass(widgetGlass.border),
        borderWidth: 1,
        borderRadius: 24,
        padding: size === 'tiny' ? 10 : 16,
        flexDirection: 'column',
        justifyContent: size === 'tiny' ? 'center' : 'space-between',
      }}
    >
      {size === 'full' ? (
        <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: 'match_parent' }}>
          <TextWidget text={TextCopy.widget.today} style={{ fontSize: 13, fontWeight: '700', color: glass(widgetGlass.textMuted) }} />
          <TextWidget
            text={meals + ' ' + TextCopy.widget.meals + '  ·  ' + workoutMin + ' ' + TextCopy.common.min}
            style={{ fontSize: 12, color: glass(widgetGlass.textMuted) }}
          />
        </FlexWidget>
      ) : null}
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <TextWidget
          text={String(Math.round(calories))}
          style={{ fontSize: size === 'tiny' ? 22 : 32, fontWeight: '800', color: glass(widgetGlass.text) }}
        />
        <TextWidget text={' ' + TextCopy.common.kcal} style={{ fontSize: size === 'tiny' ? 12 : 15, fontWeight: '600', color: glass(widgetGlass.textMuted) }} />
        {size !== 'tiny' ? (
          <TextWidget text={'   ' + proteinText} maxLines={1} style={{ fontSize: 15, fontWeight: '700', color: glass(widgetGlass.protein) }} />
        ) : null}
      </FlexWidget>
      <TextWidget text={goalText} maxLines={1} truncate="END" style={{ fontSize: size === 'tiny' ? 11 : 13, fontWeight: '600', color: statusColor }} />
      {progress !== null && size !== 'tiny' ? (
        <FlexWidget style={{ height: 6, width: 'match_parent', backgroundColor: glass(widgetGlass.track), borderRadius: 3, flexDirection: 'row' }}>
          <FlexWidget style={{ height: 6, flex: Math.max(progress, 0.01), backgroundColor: statusColor, borderRadius: 3 }} />
          <FlexWidget style={{ height: 6, flex: Math.max(1 - progress, 0.01) }} />
        </FlexWidget>
      ) : null}
      {size === 'full' ? (
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'healthtracker://edit-meal' }}
          style={{
            backgroundColor: glass(widgetGlass.button),
            borderColor: glass(widgetGlass.border),
            borderWidth: 1,
            borderRadius: 999,
            paddingVertical: 8,
            alignItems: 'center',
            width: 'match_parent',
          }}
        >
          <TextWidget text={'+  ' + TextCopy.widget.addMeal} style={{ fontSize: 14, fontWeight: '700', color: glass(widgetGlass.text) }} />
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}
