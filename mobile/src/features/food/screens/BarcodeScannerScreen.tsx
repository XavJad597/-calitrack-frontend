import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import React from 'react';
import { PlaceholderScreen } from '../../../components/PlaceholderScreen';
import type { RootStackParamList } from '../../../navigation/types';

export function BarcodeScannerScreen() {
  const navigation = useNavigation();
  const { params } =
    useRoute<RouteProp<RootStackParamList, 'BarcodeScanner'>>();
  const meal = params?.meal;

  return (
    <PlaceholderScreen
      code="S08"
      title="Barcode scanner"
      purpose="Full-screen camera (react-native-vision-camera), torch, EAN-13/8, UPC-A/E. Found → S07, not found → S09."
      edges={['top', 'bottom']}
      links={[
        {
          label: 'Simulate: found → S07',
          onPress: () =>
            navigation.navigate('FoodDetail', { foodId: 'sample', meal }),
        },
        {
          label: 'Simulate: not found → S09',
          onPress: () =>
            navigation.navigate('CreateFood', {
              barcode: '8710398000000',
              meal,
            }),
        },
        { label: 'Close', onPress: () => navigation.goBack() },
      ]}
    />
  );
}
