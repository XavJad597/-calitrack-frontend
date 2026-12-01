import React from 'react';
import { Text, type TextProps } from 'react-native';
import { theme, type TypographyVariant } from '../theme/theme';

type TextColor = keyof typeof theme.colors.text;

export type AppTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: TextColor;
};

/** All text in the app goes through this, so colors/sizes stay on-token. */
export function AppText({
  variant = 'body',
  color = 'primary',
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[
        theme.typography[variant],
        { color: theme.colors.text[color] },
        style,
      ]}
      {...rest}
    />
  );
}
