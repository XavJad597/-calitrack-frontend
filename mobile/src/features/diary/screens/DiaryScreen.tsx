import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Fab } from '../../../components/Fab';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function DiaryScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.fill}>
      <PlaceholderScreen
        code="S05"
        title="Food diary"
        purpose="Date switcher, day summary, meal sections with entries, swipe to delete with undo."
        links={[
          {
            label: 'Tap entry → S07 (edit)',
            onPress: () =>
              navigation.navigate('FoodDetail', {
                foodId: 'sample',
                entryId: 'sample',
              }),
          },
        ]}
      />
      <Fab onPress={() => navigation.navigate('AddFood')} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
