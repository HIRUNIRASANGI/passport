import React from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '../theme';
import { AppIcon } from './AppIcon';

export type IconButtonProps = {
  icon: string;
  /** Required: icon-only buttons need a label for screen readers. */
  accessibilityLabel: string;
  onPress: () => void;
  color?: string;
  backgroundColor?: string;
  size?: number;
  selected?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** A square icon button that always meets the 48dp minimum touch target. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color,
  backgroundColor,
  size,
  selected,
  disabled,
  style,
  testID,
}: IconButtonProps) {
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        backgroundColor ? { backgroundColor } : null,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <AppIcon name={icon} color={color} size={size} />
    </Pressable>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    base: {
      width: t.sizing.touchTarget,
      height: t.sizing.touchTarget,
      borderRadius: t.radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: 0.7 },
    disabled: { opacity: 0.4 },
  }),
);
