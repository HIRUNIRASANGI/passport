import { zodResolver } from '@hookform/resolvers/zod';
import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, TextInput, View } from 'react-native';
import { useAppDispatch } from '../../../app/hooks';
import {
  AppText,
  Banner,
  Button,
  FormScreen,
  TextField,
} from '../../../components';
import type { AuthScreenProps } from '../../../navigation/types';
import { getErrorMessage } from '../../../services/api/errorMessage';
import { makeStyles } from '../../../theme';
import { useLoginMutation } from '../api/authApi';
import { signIn } from '../authThunks';
import { AuthHeader } from '../components/AuthHeader';
import { loginSchema, type LoginFormValues } from '../validation';

/** A DummyJSON test account, shown so the app can be tried straight away. */
const DEMO_ACCOUNT: LoginFormValues = { username: 'emilys', password: 'emilyspass' };

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInput>(null);
  const registeredName = route.params?.registeredName;

  const { control, handleSubmit, setValue, formState } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async values => {
    setFormError(null);
    try {
      const response = await login(values).unwrap();
      // On success RootNavigator switches to the Main tabs automatically.
      await dispatch(signIn(response)).unwrap();
    } catch (error) {
      setFormError(
        typeof error === 'string'
          ? error
          : getErrorMessage(error, 'Unable to sign in. Please try again.'),
      );
    }
  });

  const fillDemoAccount = () => {
    setValue('username', DEMO_ACCOUNT.username, { shouldValidate: true });
    setValue('password', DEMO_ACCOUNT.password, { shouldValidate: true });
  };

  return (
    <FormScreen>
      <AuthHeader title="Passport" subtitle="Discover countries and plan your travel wishlist." />

      {registeredName ? (
        <Banner
          tone="success"
          testID="register-success"
          message={`Welcome, ${registeredName}! Your account was created. DummyJSON does not keep new users, so sign in with the demo account below.`}
        />
      ) : null}
      {formError ? <Banner tone="error" message={formError} testID="login-error" /> : null}

      <Controller
        control={control}
        name="username"
        render={({ field, fieldState }) => (
          <TextField
            testID="login-username"
            label="Username"
            icon="user"
            placeholder="e.g. emilys"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            ref={passwordRef}
            testID="login-password"
            label="Password"
            icon="lock"
            secure
            placeholder="Your password"
            autoCapitalize="none"
            autoComplete="password"
            textContentType="password"
            returnKeyType="go"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={onSubmit}
            error={fieldState.error?.message}
          />
        )}
      />

      <Button
        testID="login-submit"
        title="Sign in"
        icon="log-in"
        onPress={onSubmit}
        loading={isLoading || formState.isSubmitting}
      />

      <View style={styles.demoCard}>
        <AppText variant="caption" tone="muted" style={styles.demoText}>
          Demo account: {DEMO_ACCOUNT.username} / {DEMO_ACCOUNT.password}
        </AppText>
        <Button
          title="Use demo account"
          variant="ghost"
          icon="zap"
          onPress={fillDemoAccount}
          testID="login-demo"
        />
      </View>

      <View style={styles.footer}>
        <AppText tone="muted">New to Passport?</AppText>
        <Button
          title="Create an account"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
          testID="go-to-register"
        />
      </View>
    </FormScreen>
  );
}

const useStyles = makeStyles(t =>
  StyleSheet.create({
    demoCard: {
      gap: t.spacing.sm,
      padding: t.spacing.md,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surfaceMuted,
    },
    demoText: { textAlign: 'center' },
    footer: { gap: t.spacing.sm, alignItems: 'stretch', marginTop: t.spacing.sm },
  }),
);
