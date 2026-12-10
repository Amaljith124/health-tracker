// Placeholder layout shown while a screen loads its data for the first time, shaped like the real screen:
// - "day": day switcher + hero card + cards (Meals, Workouts)
// - "cards": hero + stat tiles + cards (Profile, Insights)
// - "calendar": month grid + tiles
// - "list": search box + rows (Add food, Food list)
import React from 'react';
import { View } from 'react-native';
import Skeleton from '../skeleton/Skeleton';
import useThemedStyles from '../../hooks/useThemedStyles';
import makeStyles from './screenSkeletonStyles';

type Variant = 'day' | 'cards' | 'calendar' | 'list';

const rows = [0, 1, 2, 3, 4, 5, 6, 7];
const weeks = [0, 1, 2, 3, 4];
const days = [0, 1, 2, 3, 4, 5, 6];

export default function ScreenSkeleton({ variant }: { variant: Variant }) {
  const styles = useThemedStyles(makeStyles);
  if (variant === 'list') {
    return (
      <View>
        <Skeleton height={48} style={styles.gap} />
        {rows.map((row) => (
          <View key={row} style={styles.row}>
            <View style={styles.flex}>
              <Skeleton height={14} width="60%" />
              <Skeleton height={11} width="40%" style={styles.lineGap} />
            </View>
            <Skeleton height={24} width={24} round />
          </View>
        ))}
      </View>
    );
  } else if (variant === 'calendar') {
    return (
      <View>
        <View style={styles.card}>
          <Skeleton height={20} width="45%" style={styles.centered} />
          {weeks.map((week) => (
            <View key={week} style={styles.week}>
              {days.map((day) => (
                <Skeleton key={day} height={32} width={32} round />
              ))}
            </View>
          ))}
        </View>
        <View style={styles.tiles}>
          <Skeleton height={96} style={styles.flex} />
          <Skeleton height={96} style={styles.flex} />
        </View>
      </View>
    );
  } else {
    return (
      <View>
        {variant === 'day' ? (
          <View style={styles.switcher}>
            <Skeleton height={40} width={40} round />
            <Skeleton height={20} width={110} />
            <Skeleton height={40} width={40} round />
          </View>
        ) : null}
        <Skeleton height={variant === 'day' ? 190 : 110} style={styles.hero} />
        {variant === 'cards' ? (
          <View style={styles.tiles}>
            <Skeleton height={96} style={styles.flex} />
            <Skeleton height={96} style={styles.flex} />
          </View>
        ) : null}
        {[0, 1].map((card) => (
          <View key={card} style={styles.card}>
            <Skeleton height={18} width="40%" />
            <Skeleton height={14} style={styles.lineGapLarge} />
            <Skeleton height={14} width="85%" style={styles.lineGap} />
            <Skeleton height={44} style={styles.lineGapLarge} />
          </View>
        ))}
      </View>
    );
  }
}
