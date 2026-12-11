import { DarkTheme, DefaultTheme, type Theme as NavTheme } from '@react-navigation/native';
import type { Theme } from '../theme';

/** Maps the design tokens onto React Navigation's theme. */
export const toNavigationTheme = (theme: Theme): NavTheme => {
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.favourite,
    },
  };
};
