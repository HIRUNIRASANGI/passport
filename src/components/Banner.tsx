import React from 'react';
import { StyleSheet, View } from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type BannerProps = {
  tone: 'error' | 'success' | 'info';
  message: string;
  testID?: string;
};

/** Inline message for form-level errors and confirmations. */
export function Banner({ tone, message, testID }: BannerProps) {
  const theme = useTheme();
  const styles = useStyles();
  const config = {
    error: { icon: 'alert-triangle', fg: theme.colors.danger, bg: theme.colors.dangerMuted },
    success: { icon: 'check-circle', fg: theme.colors.primary, bg: theme.colors.primaryMuted },
    info: { icon: 'info', fg: theme.colors.primary, bg: theme.colors.primaryMuted },
  }[tone];

  return (
    <View
      testID={testID}
      style={[styles.banner, { backgroundColor: config.bg }]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <AppIcon name={config.icon} color={config.fg} />
      <AppText style={[styles.text, { color: config.fg }]}>{message}</AppText>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: t.spacing.sm,
      padding: t.spacing.md,
      borderRadius: t.radius.md,
    },
    text: { flex: 1 },
  }),
);
