import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';

type AuthHeaderProps = { title: string; subtitle: string };

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <AppIcon name="globe" size={32} color={theme.colors.onPrimary} />
      </View>
      <AppText variant="display" accessibilityRole="header">
        {title}
      </AppText>
      <AppText tone="muted" style={styles.subtitle}>
        {subtitle}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: { alignItems: 'center', gap: t.spacing.sm, marginBottom: t.spacing.md },
    logo: {
      width: 64,
      height: 64,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: t.spacing.sm,
    },
    subtitle: { textAlign: 'center' },
  }),
);
