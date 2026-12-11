import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityHint?: string;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  testID,
  accessibilityHint,
}: ButtonProps) {
  const theme = useTheme();
  const styles = useStyles();
  const isDisabled = disabled || loading;

  const foreground: Record<Variant, string> = {
    primary: theme.colors.onPrimary,
    secondary: theme.colors.primary,
    ghost: theme.colors.text,
    danger: theme.colors.danger,
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground[variant]} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <AppIcon
              name={icon}
              size={theme.sizing.iconMd}
              color={foreground[variant]}
            />
          ) : null}
          <AppText variant="label" style={{ color: foreground[variant] }}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    base: {
      minHeight: t.sizing.touchTarget,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
    },
    primary: { backgroundColor: t.colors.primary },
    secondary: {
      backgroundColor: t.colors.primaryMuted,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    danger: {
      backgroundColor: t.colors.dangerMuted,
    },
    pressed: { opacity: 0.85 },
    disabled: { opacity: 0.5 },
  }),
);
