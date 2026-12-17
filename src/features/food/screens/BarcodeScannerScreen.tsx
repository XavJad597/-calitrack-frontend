import {
  useIsFocused,
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import { AppText } from '../../../components/AppText';
import { useToggle } from '../../../hooks/useToggle';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { SCANNED_CODE_TYPES } from '../barcode';
import { CameraPermissionPrompt } from '../components/CameraPermissionPrompt';
import { ManualBarcodeEntry } from '../components/ManualBarcodeEntry';
import { ScanFrame } from '../components/ScanFrame';
import { ScannerTopBar } from '../components/ScannerTopBar';
import { ScanResultCard } from '../components/ScanResultCard';
import { useBarcodeScan } from '../hooks/useBarcodeScan';
import { useCameraAccess } from '../hooks/useCameraAccess';
import type { FoodDetail } from '../types';

type Navigation = NativeStackNavigationProp<
  RootStackParamList,
  'BarcodeScanner'
>;

/** S08 – Full-screen barcode scanner: found → S07, unknown → S09. */
export function BarcodeScannerScreen() {
  const navigation = useNavigation<Navigation>();
  const { params } =
    useRoute<RouteProp<RootStackParamList, 'BarcodeScanner'>>();
  const { meal, date } = params ?? {};
  const focused = useIsFocused();
  const device = useCameraDevice('back');
  const { access, request, openSettings } = useCameraAccess();
  const [torchOn, toggleTorch] = useToggle();

  const openFood = useCallback(
    (food: FoodDetail) =>
      navigation.replace('FoodDetail', { foodId: food.id, meal, date }),
    [navigation, meal, date],
  );
  const { phase, lookUp, scanAgain, retry } = useBarcodeScan(openFood);

  const codeScanner = useCodeScanner({
    codeTypes: [...SCANNED_CODE_TYPES],
    onCodeScanned: codes => {
      const value = codes[0]?.value;
      if (value) {
        lookUp(value);
      }
    },
  });

  const cameraRunning =
    focused && access === 'granted' && phase.kind === 'scanning';

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.topInset}>
        <ScannerTopBar
          torchOn={torchOn}
          torchAvailable={access === 'granted' && !!device?.hasTorch}
          onClose={navigation.goBack}
          onToggleTorch={toggleTorch}
        />
      </SafeAreaView>

      <View style={styles.cameraArea}>
        {access === 'granted' && device ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={cameraRunning}
            codeScanner={codeScanner}
            torch={torchOn && device.hasTorch ? 'on' : 'off'}
          />
        ) : null}
        {access === 'granted' && !device ? (
          <AppText color="inverse" style={styles.noCamera}>
            No camera found on this device.
          </AppText>
        ) : null}
        {access === 'granted' && device ? <ScanFrame phase={phase} /> : null}
      </View>

      <SafeAreaView edges={['bottom']} style={styles.panel}>
        <View style={styles.panelContent}>
          {access !== 'granted' ? (
            <CameraPermissionPrompt
              denied={access === 'denied'}
              onAllow={request}
              onOpenSettings={openSettings}
            />
          ) : null}
          {phase.kind === 'notFound' || phase.kind === 'error' ? (
            <ScanResultCard
              phase={phase}
              onAddProduct={() =>
                navigation.replace('CreateFood', {
                  barcode: phase.code,
                  meal,
                  date,
                })
              }
              onSearchInstead={() =>
                navigation.replace('AddFood', { meal, date })
              }
              onRetry={retry}
              onScanAgain={scanAgain}
            />
          ) : (
            <ManualBarcodeEntry
              disabled={phase.kind === 'looking'}
              onSubmit={lookUp}
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.brand.charcoal,
  },
  topInset: {
    backgroundColor: theme.colors.brand.charcoal,
  },
  cameraArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCamera: {
    textAlign: 'center',
    padding: theme.spacing.lg,
  },
  panel: {
    backgroundColor: theme.colors.background.default,
  },
  panelContent: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
});
