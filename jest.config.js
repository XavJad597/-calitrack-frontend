module.exports = {
  preset: '@react-native/jest-preset',
  // These packages ship untransformed ES modules.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-keychain|react-native-svg)/)',
  ],
};
