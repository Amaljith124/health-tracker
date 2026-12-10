// Bar per day (calories or workout minutes). Tap a bar to see its value. Only every 7th day is labelled
// so the axis stays readable on a phone.
import React from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { DayValue } from '../../types/Models';
import { shortDate } from '../../utils/Date';
import makeStyles from './dayBarChartStyles';

type Props = { days: DayValue[]; color: string; unit: string };

export default function DayBarChart({ days, color, unit }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = width - 110;
  const barWidth = Math.max(4, chartWidth / days.length - 2);
  const data = days.map((day, index) => ({
    value: Math.round(day.value),
    label: index % 7 === 0 ? shortDate(day.date) : '',
    date: day.date,
  }));
  return (
    <BarChart
      data={data}
      width={chartWidth}
      height={160}
      barWidth={barWidth}
      spacing={2}
      initialSpacing={2}
      frontColor={color}
      barBorderTopLeftRadius={2}
      barBorderTopRightRadius={2}
      noOfSections={4}
      rulesColor={colors.border}
      yAxisColor={colors.border}
      xAxisColor={colors.border}
      yAxisTextStyle={styles.axisText}
      xAxisLabelTextStyle={styles.axisText}
      labelWidth={36}
      autoCenterTooltip
      renderTooltip={(item: { value: number; date: string }) => (
        <View style={styles.tooltip}>
          <Text style={styles.tooltipText}>
            {shortDate(item.date)}: {item.value} {unit}
          </Text>
        </View>
      )}
    />
  );
}
