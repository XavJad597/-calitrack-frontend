import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';

export function RecipesScreen() {
  const navigation = useNavigation();
  return (
    <PlaceholderScreen
      code="S12"
      title="Recipes"
      purpose="Recipe list, editor (servings + ingredients), detail with Log serving → S07. (Should)"
      edges={['top', 'bottom']}
      links={[{ label: 'Back', onPress: () => navigation.goBack() }]}
    />
  );
}
