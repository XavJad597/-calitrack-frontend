import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Screen } from '../../../components/Screen';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { useCreateFood } from '../../diary/queries';
import { CreateFoodFormFields } from '../components/CreateFoodFormFields';

type Navigation = NativeStackNavigationProp<RootStackParamList, 'CreateFood'>;

/** S09 – Create a food, or add a product nobody has added yet ("Local Food Commons"). */
export function CreateFoodScreen() {
  const navigation = useNavigation<Navigation>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'CreateFood'>>();
  const barcode = params?.barcode;
  const createFood = useCreateFood();

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          {barcode ? "You're the first to add this product" : 'Create food'}
        </AppText>
        <Button
          variant="text"
          title="Back"
          onPress={() => navigation.goBack()}
        />
      </View>
      {barcode ? (
        <AppText color="secondary">
          Add it once and it's available to everyone.
        </AppText>
      ) : null}

      {createFood.error ? (
        <Banner tone="error" message={describeError(createFood.error)} />
      ) : null}

      <CreateFoodFormFields
        initialName={params?.name}
        barcode={barcode}
        saving={createFood.isPending}
        onSubmit={request =>
          createFood.mutate(request, {
            // Replace the form so Back from the food sheet does not return to it.
            onSuccess: food =>
              navigation.replace('FoodDetail', {
                foodId: food.id,
                meal: params?.meal,
                date: params?.date,
              }),
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  title: {
    flex: 1,
  },
});
