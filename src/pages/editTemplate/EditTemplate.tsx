// New / edit workout template page: a name ("Push Day") and the exercises in the order they are done.
// Search adds an exercise to the end; tapping an added one removes it. Deleting a template goes through
// ConfirmDialog and never touches exercises already logged.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Card from '../../components/card/Card';
import TextField from '../../components/textField/TextField';
import AppButton from '../../components/appButton/AppButton';
import PressableScale from '../../components/pressableScale/PressableScale';
import ConfirmDialog from '../../components/confirmDialog/ConfirmDialog';
import ScreenSkeleton from '../../components/screenSkeleton/ScreenSkeleton';
import EmptyState from '../../components/emptyState/EmptyState';
import { useNotification } from '../../contexts/NotificationContext';
import { useTheme } from '../../contexts/ThemeContext';
import useThemedStyles from '../../hooks/useThemedStyles';
import { deleteTemplateRequest, getExercisesRequest, getTemplateRequest, saveTemplateRequest } from '../../datastore/Datastore';
import { muscleGroups, searchExercises } from '../../datastore/ExerciseData';
import MuscleFilter from '../../components/muscleFilter/MuscleFilter';
import TextCopy from '../../constants/Text';
import { Exercise } from '../../types/Models';
import makePageStyles from '../../styles/pageStyles';
import makeStyles from './editTemplateStyles';

export default function EditTemplate() {
  const params = useLocalSearchParams<{ id?: string }>();
  const notify = useNotification();
  const { colors } = useTheme();
  const pageStyles = useThemedStyles(makePageStyles);
  const styles = useThemedStyles(makeStyles);
  const id = params.id ? Number(params.id) : 0;
  const [exercises, setExercises] = useState<Exercise[]>([]);
  // false until the exercise list (and the template, when editing) has loaded
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  // muscle group chip picked above the search results ('' = all)
  const [muscle, setMuscle] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    Promise.all([getExercisesRequest(), id > 0 ? getTemplateRequest(id) : Promise.resolve(null)])
      .then((results) => {
        setLoaded(true);
        setExercises(results[0]);
        if (results[1]) {
          setName(results[1].name);
          setPicked(results[1].exerciseIds);
        } else {
          // new template
        }
      })
      .catch((error) => {
        console.error('[EditTemplate.load] load failed', id, error);
        setLoaded(true);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  }, [id]);

  const save = () => {
    if (name.trim().length > 0 && picked.length > 0) {
      saveTemplateRequest(id, name.trim(), picked)
        .then(() => {
          notify({ type: 'SUCCESS', message: name.trim(), title: TextCopy.templates.saved });
          router.back();
        })
        .catch((error) => {
          console.error('[EditTemplate.save] save failed', id, error);
          notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
        });
    } else {
      notify({ type: 'ERROR', message: TextCopy.templates.invalid, title: TextCopy.common.errorTitle });
    }
  };

  const confirmDelete = () => {
    setConfirmOpen(false);
    deleteTemplateRequest(id)
      .then((message) => {
        notify({ type: 'SUCCESS', message: message, title: TextCopy.templates.deleted });
        router.back();
      })
      .catch((error) => {
        console.error('[EditTemplate.confirmDelete] delete failed', id, error);
        notify({ type: 'ERROR', message: error.message ? error.message : error, title: error.title ? error.title : TextCopy.common.errorTitle });
      });
  };

  const pickedExercises = picked
    .map((exerciseId) => exercises.find((item) => item.id === exerciseId))
    .filter((item): item is Exercise => item !== undefined);
  const results = searchExercises(exercises.filter((item) => !picked.includes(item.id)), query, muscle);

  return (
    <View style={pageStyles.screen}>
      <Stack.Screen options={{ title: id > 0 ? TextCopy.templates.editTitle : TextCopy.templates.newTitle }} />
      <ScrollView contentContainerStyle={pageStyles.content} keyboardShouldPersistTaps="handled">
        {loaded ? (
          <View>
            <Card>
              <TextField label={TextCopy.templates.name} value={name} onChangeText={setName} placeholder={TextCopy.templates.namePlaceholder} autoFocus={id === 0} />
            </Card>
            <Card title={TextCopy.templates.picked}>
              {pickedExercises.length === 0 ? <EmptyState icon="list-outline" message={TextCopy.templates.hint} /> : null}
              {pickedExercises.map((item, index) => (
                <PressableScale key={item.id} style={styles.row} onPress={() => setPicked(picked.filter((exerciseId) => exerciseId !== item.id))}>
                  <Text style={styles.order}>{index + 1}</Text>
                  <View style={pageStyles.flex}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={pageStyles.muted} numberOfLines={1}>{item.muscles.join(' · ')}</Text>
                  </View>
                  <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                </PressableScale>
              ))}
            </Card>
            <AppButton title={TextCopy.common.save} icon="checkmark" onPress={save} />
            {id > 0 ? <AppButton title={TextCopy.templates.delete} icon="trash-outline" variant="danger" onPress={() => setConfirmOpen(true)} /> : null}
            <Card title={TextCopy.templates.pick}>
              <TextField label={TextCopy.templates.pick} value={query} onChangeText={setQuery} placeholder={TextCopy.templates.search} />
              <MuscleFilter groups={muscleGroups} value={muscle} onChange={setMuscle} />
              {results.map((item) => (
                <PressableScale key={item.id} style={styles.result} onPress={() => setPicked([...picked, item.id])}>
                  <View style={pageStyles.flex}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={pageStyles.muted} numberOfLines={1}>{item.muscles.join(' · ')}</Text>
                  </View>
                  <Ionicons name="add-circle" size={24} color={colors.primary} />
                </PressableScale>
              ))}
            </Card>
          </View>
        ) : (
          <ScreenSkeleton variant="list" />
        )}
      </ScrollView>
      <ConfirmDialog
        visible={confirmOpen}
        title={TextCopy.templates.deleteTitle}
        message={TextCopy.templates.deleteMessage}
        confirmLabel={TextCopy.common.delete}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </View>
  );
}
