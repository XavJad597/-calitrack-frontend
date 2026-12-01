import { DefaultTheme, type Theme as NavTheme } from '@react-navigation/native';
import { theme } from '../theme/theme';

export const navigationTheme: NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.brand.primary,
    background: theme.colors.background.default,
    card: theme.colors.background.surface,
    text: theme.colors.text.primary,
    border: theme.colors.background.border,
    notification: theme.colors.status.error,
  },
};
