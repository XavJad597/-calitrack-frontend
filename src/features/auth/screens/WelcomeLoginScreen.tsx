import { zodResolver } from '@hookform/resolvers/zod';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { BackendStatus } from '../../../components/BackendStatus';
import { Button } from '../../../components/Button';
import { Screen } from '../../../components/Screen';
import { TextField } from '../../../components/TextField';
import type { RootStackParamList } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { login } from '../authApi';
import { useAuth } from '../AuthContext';
import { emailSchema } from '../validation';

// Login only checks that something was typed; the server decides if it is right.
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
});
type LoginForm = z.infer<typeof loginSchema>;

/** S01 – Welcome & Login. */
export function WelcomeLoginScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Welcome'>>();
  const { signIn } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: tokens => signIn(tokens),
  });

  const submit = handleSubmit(values =>
    mutation.mutate({ email: values.email, password: values.password }),
  );
  const clearServerError = () => {
    if (mutation.isError) {
      mutation.reset();
    }
  };

  return (
    <Screen scroll edges={['top', 'bottom']} contentStyle={styles.content}>
      <View style={styles.brand}>
        <View style={styles.mark}>
          <AppText variant="title" color="inverse">
            C
          </AppText>
        </View>
        <AppText variant="display">CaliTrack</AppText>
        <AppText variant="body" color="secondary" style={styles.tagline}>
          Track what you eat {'–'} including roti and bami.
        </AppText>
      </View>

      {route.params?.notice === 'passwordReset' && (
        <Banner
          tone="success"
          message="Your password was changed. Log in with your new password."
        />
      )}
      {mutation.isError && (
        <Banner
          tone="error"
          testID="login-error"
          message={describeError(mutation.error)}
        />
      )}

      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <TextField
              label="Email"
              testID="login-email"
              value={field.value}
              onChangeText={text => {
                clearServerError();
                field.onChange(text);
              }}
              onBlur={field.onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              textContentType="emailAddress"
              returnKeyType="next"
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <TextField
              label="Password"
              testID="login-password"
              password
              value={field.value}
              onChangeText={text => {
                clearServerError();
                field.onChange(text);
              }}
              onBlur={field.onBlur}
              error={errors.password?.message}
              autoCapitalize="none"
              autoComplete="current-password"
              autoCorrect={false}
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={() => submit()}
            />
          )}
        />
        <View style={styles.forgot}>
          <Button
            variant="text"
            title="Forgot password?"
            onPress={() => navigation.navigate('ForgotPassword')}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          title="Log in"
          testID="login-submit"
          loading={mutation.isPending}
          onPress={submit}
        />
        <Button
          variant="secondary"
          title="Create account"
          onPress={() => navigation.navigate('Register')}
        />
      </View>

      <AppText variant="caption" color="secondary" style={styles.footer}>
        Free & open source {'·'} Food data from Open Food Facts
      </AppText>

      {__DEV__ && (
        <View style={styles.dev}>
          <BackendStatus />
          <Button
            variant="text"
            title="Dev: skip login"
            onPress={() => signIn({ accessToken: 'dev', refreshToken: 'dev' })}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: theme.spacing.xxl,
  },
  brand: {
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  mark: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.interactive.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagline: {
    textAlign: 'center',
  },
  form: {
    gap: theme.spacing.md,
  },
  forgot: {
    alignItems: 'flex-end',
    marginTop: -theme.spacing.sm,
  },
  actions: {
    gap: theme.spacing.md,
  },
  footer: {
    textAlign: 'center',
  },
  dev: {
    gap: theme.spacing.sm,
  },
});
