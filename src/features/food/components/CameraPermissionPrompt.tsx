import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText } from '../../../components/AppText';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { theme } from '../../../theme/theme';

type CameraPermissionPromptProps = {
  denied: boolean;
  onAllow: () => void;
  onOpenSettings: () => void;
};

/** Explains why the camera is needed; after a refusal points to settings. */
export function CameraPermissionPrompt({
  denied,
  onAllow,
  onOpenSettings,
}: CameraPermissionPromptProps) {
  return (
    <Card style={styles.card}>
      <AppText variant="heading">
        {denied ? 'Camera access is off' : 'Allow the camera'}
      </AppText>
      <AppText color="secondary">
        {denied
          ? 'Turn on camera access for CaliTrack in your phone settings to scan barcodes.'
          : 'CaliTrack uses the camera only to read food barcodes. Nothing is recorded or stored.'}
      </AppText>
      {denied ? (
        <Button title="Open settings" onPress={onOpenSettings} />
      ) : (
        <Button title="Allow camera" onPress={onAllow} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.md,
  },
});
