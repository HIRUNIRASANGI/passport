import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { AppText } from './AppText';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  testID?: string;
};

/** Filter chip. 40dp visual height plus hitSlop gives a 48dp touch target. */
export function Chip({ label, selected, onPress, testID }: ChipProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label} filter`}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <AppText
        variant="label"
        style={{ color: selected ? theme.colors.onPrimary : theme.colors.text }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    chip: {
      minHeight: 40,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.pill,
      borderWidth: 1,
      borderColor: t.colors.border,
      backgroundColor: t.colors.surface,
      justifyContent: 'center',
    },
    selected: {
      backgroundColor: t.colors.primary,
      borderColor: t.colors.primary,
    },
    pressed: { opacity: 0.8 },
  }),
);
