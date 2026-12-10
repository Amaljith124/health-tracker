// Weight over time. Only days with a logged weight are plotted; tap a point to see its value.
// The y-axis starts near the lowest weight (not at 0) so small changes are visible.
import React from 'react';
import { useWindowDimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import useThemedStyles from '../../hooks/useThemedStyles';
import { useTheme } from '../../contexts/ThemeContext';
import { DayValue } from '../../types/Models';
import { shortDate } from '../../utils/Date';
import makeStyles from './weightLineChartStyles';

export default function WeightLineChart({ points }: { points: DayValue[] }) {
  const styles = useThemedStyles(makeStyles);
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const chartWidth = width - 110;
  const values = points.map((point) => point.value);
  const min = Math.floor(Math.min(...values)) - 1;
  const max = Math.ceil(Math.max(...values)) + 1;
  const step = points.length > 1 ? chartWidth / (points.length - 1) : chartWidth;
  const labelEvery = Math.max(1, Math.ceil(points.length / 5));
  const data = points.map((point, index) => ({
    value: point.value - min,
    label: index % labelEvery === 0 ? shortDate(point.date) : '',
    dataPointText: point.value + ' kg',
  }));
  return (
    <LineChart
      data={data}
      width={chartWidth}
      height={160}
      spacing={Math.min(step, 60)}
      initialSpacing={10}
      color={colors.chartWeight}
      thickness={2}
      dataPointsColor={colors.chartWeight}
      dataPointsRadius={4}
      focusEnabled
      showTextOnFocus
      textColor={colors.text}
      textFontSize={11}
      textShiftY={-8}
      maxValue={max - min}
      yAxisOffset={0}
      noOfSections={4}
      formatYLabel={(label: string) => String(Math.round((Number(label) + min) * 10) / 10)}
      rulesColor={colors.border}
      yAxisColor={colors.border}
      xAxisColor={colors.border}
      yAxisTextStyle={styles.axisText}
      xAxisLabelTextStyle={styles.axisText}
    />
  );
}
