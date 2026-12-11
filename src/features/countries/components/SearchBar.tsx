import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppIcon, IconButton } from '../../../components';
import { makeStyles, useTheme } from '../../../theme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  const theme = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <AppIcon name="search" color={theme.colors.textMuted} />
      <TextInput
        testID="country-search"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel="Search countries"
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.input}
      />
      {value ? (
        <IconButton
          icon="x"
          accessibilityLabel="Clear search"
          color={theme.colors.textMuted}
          onPress={() => onChangeText('')}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      paddingLeft: t.spacing.md,
      minHeight: t.sizing.touchTarget,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    input: {
      flex: 1,
      minHeight: t.sizing.touchTarget,
      color: t.colors.text,
      ...t.typography.body,
    },
  }),
);
