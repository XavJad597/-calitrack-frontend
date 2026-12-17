// Native camera is unavailable in Jest.
export const Camera = Object.assign(() => null, {
  getCameraPermissionStatus: () => 'not-determined',
  requestCameraPermission: async () => 'denied',
});

export const useCameraDevice = () => undefined;
export const useCodeScanner = (config: unknown) => config;
