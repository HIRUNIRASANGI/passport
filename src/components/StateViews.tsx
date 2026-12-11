import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Button } from './Button';

type LoadingStateProps = { message?: string };

export function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      testID="loading-state"
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <AppText tone="muted">{message}</AppText>
    </View>
  );
}

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retrying,
}: ErrorStateProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container} testID="error-state">
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.dangerMuted }]}>
        <AppIcon name="wifi-off" size={28} color={theme.colors.danger} />
      </View>
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      <AppText tone="muted" style={styles.center}>
        {message}
      </AppText>
      {onRetry ? (
        <Button
          title="Try again"
          icon="refresh-cw"
          onPress={onRetry}
          loading={retrying}
          style={styles.action}
          testID="retry-button"
        />
      ) : null}
    </View>
  );
}

type EmptyStateProps = {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container} testID="empty-state">
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.primaryMuted }]}>
        <AppIcon name={icon} size={28} color={theme.colors.primary} />
      </View>
      <AppText variant="heading" style={styles.center}>
        {title}
      </AppText>
      <AppText tone="muted" style={styles.center}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          variant="secondary"
          onPress={onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: t.spacing.xl,
      gap: t.spacing.md,
      minHeight: 280,
    },
    iconCircle: {
      width: 64,
      height: 64,
      borderRadius: t.radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: t.spacing.xs,
    },
    center: { textAlign: 'center', maxWidth: 360 },
    action: { marginTop: t.spacing.sm, minWidth: 160 },
  }),
);
