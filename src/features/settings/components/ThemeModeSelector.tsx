import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon, AppText } from '../../../components';
import { makeStyles, useTheme, type ThemeMode } from '../../../theme';
import { selectThemeMode, themeModeChanged } from '../settingsSlice';

const OPTIONS: { mode: ThemeMode; label: string; icon: string }[] = [
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
  { mode: 'system', label: 'System', icon: 'smartphone' },
];

/** Dark mode toggle. The choice is persisted, so it is kept after a restart. */
export function ThemeModeSelector() {
  const theme = useTheme();
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const current = useAppSelector(selectThemeMode);

  return (
    <View style={styles.container} accessibilityRole="radiogroup" accessibilityLabel="Appearance">
      {OPTIONS.map(option => {
        const selected = option.mode === current;
        const color = selected ? theme.colors.onPrimary : theme.colors.text;
        return (
          <Pressable
            key={option.mode}
            testID={`theme-${option.mode}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${option.label} theme`}
            onPress={() => dispatch(themeModeChanged(option.mode))}
            style={[styles.option, selected && styles.selected]}
          >
            <AppIcon name={option.icon} size={theme.sizing.iconSm} color={color} />
            <AppText variant="label" style={{ color }}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      padding: t.spacing.xs,
      gap: t.spacing.xs,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceMuted,
    },
    option: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.spacing.xs,
      minHeight: t.sizing.touchTarget,
      borderRadius: t.radius.sm,
    },
    selected: { backgroundColor: t.colors.primary },
  }),
);
