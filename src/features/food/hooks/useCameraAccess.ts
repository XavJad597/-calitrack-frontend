import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { Camera } from 'react-native-vision-camera';

export type CameraAccess = 'granted' | 'askable' | 'denied';

function readAccess(): CameraAccess {
  const status = Camera.getCameraPermissionStatus();
  if (status === 'granted') {
    return 'granted';
  }
  return status === 'not-determined' ? 'askable' : 'denied';
}

/** Camera permission, re-read when the user returns from system settings. */
export function useCameraAccess() {
  const [access, setAccess] = useState<CameraAccess>(readAccess);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setAccess(readAccess());
      }
    });
    return () => subscription.remove();
  }, []);

  const request = useCallback(async () => {
    const granted = await Camera.requestCameraPermission();
    setAccess(granted === 'granted' ? 'granted' : 'denied');
  }, []);

  const openSettings = useCallback(() => Linking.openSettings(), []);

  return { access, request, openSettings };
}
