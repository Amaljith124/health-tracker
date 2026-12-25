// Quick add: log a one-off item with just a name and a guessed calorie number (and protein if known),
// without adding it to the food list. The page saves it as a meal entry (QUICK_FOOD_ID, amount 1).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Card from '../card/Card';
import TextField from '../textField/TextField';
import AppButton from '../appButton/AppButton';
import { useNotification } from '../../contexts/NotificationContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { motion } from '../../styles/theme';
import { parseAmount } from '../../utils/Calories';
import TextCopy from '../../constants/Text';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './quickAddFormStyles';

type Props = {
  // what was typed in the search box, used as the name
  initialName: string;
  onSave: (name: string, calories: number, protein: number | null) => void;
  onCancel: () => void;
};

export default function QuickAddForm({ initialName, onSave, onCancel }: Props) {
  const notify = useNotification();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const [name, setName] = useState(initialName);
  const [caloriesText, setCaloriesText] = useState('');
  const [proteinText, setProteinText] = useState('');

  const calories = Math.round(parseAmount(caloriesText));
  const protein = parseAmount(proteinText);

  const save = () => {
    if (calories > 0) {
      onSave(name.trim() ? name.trim() : TextCopy.quickAdd.defaultName, calories, proteinText.trim() && protein >= 0 ? protein : null);
    } else {
      notify({ type: 'ERROR', message: TextCopy.quickAdd.invalidCalories, title: TextCopy.common.errorTitle });
    }
  };

  return (
    <Animated.View entering={FadeIn.duration(motion.enter)}>
      <Card>
        <Text style={styles.title}>{TextCopy.quickAdd.title}</Text>
        <Text style={pageStyles.muted}>{TextCopy.quickAdd.hint}</Text>
        <View style={pageStyles.spacer} />
        <TextField label={TextCopy.quickAdd.name} value={name} onChangeText={setName} placeholder={TextCopy.quickAdd.defaultName} />
        <TextField label={TextCopy.quickAdd.calories} value={caloriesText} onChangeText={setCaloriesText} keyboardType="number-pad" autoFocus suffix={TextCopy.common.kcal} />
        <TextField label={TextCopy.quickAdd.protein} value={proteinText} onChangeText={setProteinText} keyboardType="decimal-pad" suffix={TextCopy.macros.g} />
      </Card>
      <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
      <AppButton title={TextCopy.common.cancel} variant="ghost" onPress={onCancel} />
    </Animated.View>
  );
}
