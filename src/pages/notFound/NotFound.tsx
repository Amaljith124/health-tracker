// Shown for any route that does not exist.
import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import AppButton from '../../components/appButton/AppButton';
import TextCopy from '../../constants/Text';
import pageStyles from '../../styles/pageStyles';

export default function NotFound() {
  return (
    <View style={[pageStyles.screen, pageStyles.content]}>
      <Text style={pageStyles.bigNumber}>{TextCopy.notFound.title}</Text>
      <AppButton title={TextCopy.notFound.back} onPress={() => router.replace('/')} />
    </View>
  );
}
