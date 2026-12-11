import React, { forwardRef, useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { makeStyles, useTheme } from '../theme';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  icon?: string;
  /** Shows a show/hide toggle and masks the value. */
  secure?: boolean;
  helperText?: string;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(
  function TextFieldInner(
    { label, error, icon, secure = false, helperText, multiline, ...inputProps },
    ref,
  ) {
    const theme = useTheme();
    const styles = useStyles();
    const [hidden, setHidden] = useState(secure);
    const [focused, setFocused] = useState(false);

    const borderColor = error
      ? theme.colors.danger
      : focused
      ? theme.colors.primary
      : theme.colors.border;

    return (
      <View style={styles.wrapper}>
        <AppText variant="label" style={styles.label}>
          {label}
        </AppText>
        <View
          style={[
            styles.field,
            multiline && styles.fieldMultiline,
            { borderColor },
          ]}
        >
          {icon ? (
            <AppIcon name={icon} color={theme.colors.textMuted} />
          ) : null}
          <TextInput
            {...inputProps}
            ref={ref}
            accessibilityLabel={label}
            accessibilityHint={error}
            placeholderTextColor={theme.colors.textMuted}
            secureTextEntry={hidden}
            multiline={multiline}
            style={[styles.input, multiline && styles.inputMultiline]}
            onFocus={e => {
              setFocused(true);
              inputProps.onFocus?.(e);
            }}
            onBlur={e => {
              setFocused(false);
              inputProps.onBlur?.(e);
            }}
          />
          {secure ? (
            <IconButton
              icon={hidden ? 'eye' : 'eye-off'}
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              color={theme.colors.textMuted}
              onPress={() => setHidden(h => !h)}
            />
          ) : null}
        </View>
        {error ? (
          <View style={styles.messageRow} accessibilityLiveRegion="polite">
            <AppIcon
              name="alert-circle"
              size={theme.sizing.iconSm}
              color={theme.colors.danger}
            />
            <AppText variant="caption" tone="danger">
              {error}
            </AppText>
          </View>
        ) : helperText ? (
          <AppText variant="caption" tone="muted" style={styles.helper}>
            {helperText}
          </AppText>
        ) : null}
      </View>
    );
  },
);

const useStyles = makeStyles(t =>
  StyleSheet.create({
    wrapper: { gap: t.spacing.xs },
    label: { color: t.colors.text },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: t.sizing.touchTarget,
      borderWidth: 1,
      borderRadius: t.radius.md,
      paddingLeft: t.spacing.md,
      backgroundColor: t.colors.surface,
      gap: t.spacing.sm,
    },
    fieldMultiline: {
      alignItems: 'flex-start',
      paddingTop: t.spacing.sm,
    },
    input: {
      flex: 1,
      minHeight: t.sizing.touchTarget,
      paddingRight: t.spacing.md,
      color: t.colors.text,
      ...t.typography.body,
    },
    inputMultiline: {
      minHeight: 120,
      textAlignVertical: 'top',
      paddingTop: t.spacing.xs,
    },
    messageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
    },
    helper: { marginTop: t.spacing.xxs },
  }),
);
