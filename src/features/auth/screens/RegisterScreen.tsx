import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { Controller, useForm, type FieldPath } from 'react-hook-form';
import { StyleSheet, View, type TextInputProps } from 'react-native';
import { Banner, Button, FormScreen, TextField } from '../../../components';
import type { AuthScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../services/api/errorMessage';
import { makeStyles } from '../../../theme';
import { useRegisterMutation } from '../api/authApi';
import { AuthHeader } from '../components/AuthHeader';
import { registerSchema, type RegisterFormValues } from '../validation';

type FieldConfig = {
  name: FieldPath<RegisterFormValues>;
  label: string;
  icon: string;
  secure?: boolean;
  helperText?: string;
  inputProps?: TextInputProps;
};

const FIELDS: FieldConfig[] = [
  {
    name: 'firstName',
    label: 'First name',
    icon: 'user',
    inputProps: { autoComplete: 'given-name', textContentType: 'givenName' },
  },
  {
    name: 'lastName',
    label: 'Last name',
    icon: 'user',
    inputProps: { autoComplete: 'family-name', textContentType: 'familyName' },
  },
  {
    name: 'username',
    label: 'Username',
    icon: 'at-sign',
    helperText: 'Letters, numbers, dots and underscores',
    inputProps: { autoCapitalize: 'none', autoCorrect: false, autoComplete: 'username-new' },
  },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail',
    inputProps: {
      autoCapitalize: 'none',
      autoCorrect: false,
      keyboardType: 'email-address',
      autoComplete: 'email',
      textContentType: 'emailAddress',
    },
  },
  {
    name: 'password',
    label: 'Password',
    icon: 'lock',
    secure: true,
    helperText: 'At least 8 characters with a letter and a number',
    inputProps: { autoCapitalize: 'none', autoComplete: 'password-new', textContentType: 'newPassword' },
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    icon: 'lock',
    secure: true,
    inputProps: { autoCapitalize: 'none', textContentType: 'newPassword' },
  },
];

export function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const styles = useStyles();
  const [register, { isLoading }] = useRegisterMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _ignored, ...user }) => {
    setFormError(null);
    try {
      const created = await register(user).unwrap();
      navigation.navigate('Login', { registeredName: created.firstName });
    } catch (error) {
      setFormError(getErrorMessage(error, 'Unable to create your account.'));
    }
  });

  return (
    <FormScreen edges={['bottom']}>
      <AuthHeader title="Create account" subtitle="Save favourite countries, notes and photos." />
      {formError ? <Banner tone="error" message={formError} /> : null}

      {FIELDS.map(config => (
        <Controller
          key={config.name}
          control={control}
          name={config.name}
          render={({ field, fieldState }) => (
            <TextField
              testID={`register-${config.name}`}
              label={config.label}
              icon={config.icon}
              secure={config.secure}
              helperText={config.helperText}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              {...config.inputProps}
            />
          )}
        />
      ))}

      <View style={styles.actions}>
        <Button
          testID="register-submit"
          title="Create account"
          icon="user-plus"
          onPress={onSubmit}
          loading={isLoading}
        />
        <Button
          title="I already have an account"
          variant="ghost"
          onPress={() => navigation.goBack()}
        />
      </View>
    </FormScreen>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    actions: { gap: t.spacing.sm, marginTop: t.spacing.sm },
  }),
);
