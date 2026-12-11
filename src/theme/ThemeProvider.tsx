import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, type Theme } from './tokens';

export type ThemeMode = 'system' | 'light' | 'dark';

const ThemeContext = createContext<Theme>(lightTheme);

type ThemeProviderProps = {
  mode: ThemeMode;
  children: React.ReactNode;
};

/** Resolves the user's theme preference (or the OS setting) into a Theme. */
export function ThemeProvider({ mode, children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = (): Theme => useContext(ThemeContext);

/**
 * Builds a memoised, theme-aware stylesheet:
 *   const useStyles = makeStyles(t => StyleSheet.create({...}));
 *   const styles = useStyles();
 */
export function makeStyles<T>(factory: (theme: Theme) => T) {
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => factory(theme), [theme]);
  };
}
