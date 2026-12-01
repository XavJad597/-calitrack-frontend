module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // zod 4 ships ES modules that use `export * as ns from`, which Metro's
  // preset does not transform on its own.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
