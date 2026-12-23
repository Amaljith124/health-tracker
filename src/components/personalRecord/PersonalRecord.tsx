// An exercise's personal records (best weight, best session, most reps, longest distance or time) with the
// day each was set, shown at the top of the logging form. Before the first log it says the first one is set today.
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import TextCopy from '../../constants/Text';
import { ExerciseKind, PersonalRecord as RecordData } from '../../types/Models';
import { recordLines } from '../../utils/Records';
import makeStyles from './personalRecordStyles';

type Props = { record: RecordData; kind: ExerciseKind; bodyweight: boolean };

export default function PersonalRecord({ record, kind, bodyweight }: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const lines = recordLines(record, kind, bodyweight);
  return (
    <View style={styles.box} accessible accessibilityLabel={TextCopy.records.title + ': ' + (lines.length > 0 ? lines.map((line) => line.label + ' ' + line.value + ', ' + line.date).join('; ') : TextCopy.records.none)}>
      <View style={styles.titleRow}>
        <Ionicons name="trophy-outline" size={16} color={colors.accent} />
        <Text style={styles.title}>{TextCopy.records.title}</Text>
      </View>
      {lines.length > 0 ? (
        lines.map((line) => (
          <View key={line.key} style={styles.line}>
            <Text style={styles.label}>{line.label}</Text>
            <Text style={styles.value}>{line.value}</Text>
            <Text style={styles.date}>{line.date}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.none}>{TextCopy.records.none}</Text>
      )}
    </View>
  );
}
