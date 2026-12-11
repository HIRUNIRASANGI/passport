import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '../components';
import { makeStyles, useTheme } from '../theme';

/** Shown while the Keychain session and saved data are loaded. */
export function SplashScreen() {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container} accessibilityLabel="Loading Passport">
      <View style={styles.logo}>
        <AppIcon name="globe" size={40} color={theme.colors.onPrimary} />
      </View>
      <AppText variant="title">Passport</AppText>
      <ActivityIndicator color={theme.colors.primary} />
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: t.spacing.lg,
      backgroundColor: t.colors.background,
    },
    logo: {
      width: 80,
      height: 80,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
