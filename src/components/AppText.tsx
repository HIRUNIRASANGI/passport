import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useTheme, type Theme } from '../theme';

type Variant = keyof Theme['typography'];
type Tone = 'default' | 'muted' | 'primary' | 'danger' | 'inverse';

export type AppTextProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
};

export function AppText({
  variant = 'body',
  tone = 'default',
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const colorByTone: Record<Tone, string> = {
    default: theme.colors.text,
    muted: theme.colors.textMuted,
    primary: theme.colors.primary,
    danger: theme.colors.danger,
    inverse: theme.colors.textInverse,
  };

  return (
    <Text
      style={[theme.typography[variant], { color: colorByTone[tone] }, style]}
      {...rest}
    />
  );
}
