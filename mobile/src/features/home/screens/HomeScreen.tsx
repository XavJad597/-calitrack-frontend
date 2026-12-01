import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Fab } from '../../../components/Fab';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function HomeScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.fill}>
      <PlaceholderScreen
        code="S04"
        title="Home"
        purpose="Calorie ring (remaining), macro card, meals today, recent foods, weight & BMI mini card."
        links={[
          {
            label: 'Lunch + → S06',
            onPress: () => navigation.navigate('AddFood', { meal: 'LUNCH' }),
          },
          {
            label: 'Weight & BMI → S10',
            onPress: () => navigation.navigate('Tabs', { screen: 'Progress' }),
          },
        ]}
      />
      <Fab onPress={() => navigation.navigate('AddFood')} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
