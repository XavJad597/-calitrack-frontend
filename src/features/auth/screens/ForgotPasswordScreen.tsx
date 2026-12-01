import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { BackLink } from '../../../components/BackLink';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { CodeInput } from '../../../components/CodeInput';
import { PasswordChecklist } from '../../../components/PasswordChecklist';
import { Screen } from '../../../components/Screen';
import { TextField } from '../../../components/TextField';
import { env } from '../../../config/env';
import { theme } from '../../../theme/theme';
import {
  MOCK_EXPIRED_CODE,
  MOCK_VALID_CODE,
  passwordResetApi,
} from '../passwordResetApi';
import { useCountdown } from '../useCountdown';
import { emailSchema, newPasswordSchema } from '../validation';

const RESEND_AFTER_SECONDS = 30;
const CODE_LENGTH = 6;

type Step = 'email' | 'code' | 'password';

const emailForm = z.object({ email: emailSchema });
type EmailForm = z.infer<typeof emailForm>;

const passwordForm = z
  .object({ password: newPasswordSchema, confirm: z.string() })
  .refine(values => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });
type PasswordForm = z.infer<typeof passwordForm>;

/** S02 – Forgot password: email -> 6-digit code -> new password. */
export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState(false);
  const resend = useCountdown(RESEND_AFTER_SECONDS);

  const goBack = () => {
    if (step === 'password') {
      setStep('code');
    } else if (step === 'code') {
      setCode('');
      setCodeError(null);
      setStep('email');
    } else {
      navigation.goBack();
    }
  };

  const requestCode = useMutation({
    mutationFn: (address: string) => passwordResetApi.requestCode(address),
  });
  const verifyCode = useMutation({
    mutationFn: () => passwordResetApi.verifyCode(email, code),
  });
  const resetPassword = useMutation({
    mutationFn: (newPassword: string) =>
      passwordResetApi.resetPassword(email, code, newPassword),
  });

  // Step 1
  const emailFormState = useForm<EmailForm>({
    resolver: zodResolver(emailForm),
    defaultValues: { email: '' },
  });
  const sendCode = emailFormState.handleSubmit(async values => {
    try {
      await requestCode.mutateAsync(values.email);
    } catch {
      return; // the error banner reads requestCode.error
    }
    setEmail(values.email);
    setCode('');
    setCodeError(null);
    setStep('code');
    resend.restart();
  });

  // Step 2
  const checkCode = async () => {
    setCodeError(null);
    try {
      await verifyCode.mutateAsync();
      setStep('password');
    } catch (error) {
      setCodeError(describeError(error));
    }
  };
  const resendCode = async () => {
    setCodeError(null);
    setCode('');
    try {
      await requestCode.mutateAsync(email);
      resend.restart();
      setResendNotice(true);
    } catch {
      // shown through requestCode.error
    }
  };

  // Step 3
  const passwordFormState = useForm<PasswordForm>({
    resolver: zodResolver(passwordForm),
    defaultValues: { password: '', confirm: '' },
  });
  const newPassword = useWatch({
    control: passwordFormState.control,
    name: 'password',
  });
  const savePassword = passwordFormState.handleSubmit(async values => {
    try {
      await resetPassword.mutateAsync(values.password);
    } catch {
      return; // the error banner reads resetPassword.error
    }
    navigation.navigate('Welcome', { notice: 'passwordReset' });
  });

  const stepNumber = step === 'email' ? 1 : step === 'code' ? 2 : 3;

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackLink onPress={goBack} />
        <AppText variant="caption" color="secondary">
          Step {stepNumber} of 3
        </AppText>
      </View>

      {step === 'email' && (
        <>
          <View style={styles.intro}>
            <AppText variant="title">Forgot your password?</AppText>
            <AppText color="secondary">
              Enter your email and we will send you a 6-digit code.
            </AppText>
          </View>
          {requestCode.isError && (
            <Banner tone="error" message={describeError(requestCode.error)} />
          )}
          <Controller
            control={emailFormState.control}
            name="email"
            render={({ field, fieldState }) => (
              <TextField
                label="Email"
                testID="forgot-email"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => sendCode()}
              />
            )}
          />
          <Button
            title="Send code"
            testID="forgot-send"
            loading={requestCode.isPending}
            onPress={sendCode}
          />
        </>
      )}

      {step === 'code' && (
        <>
          <View style={styles.intro}>
            <AppText variant="title">Enter the code</AppText>
            <AppText color="secondary">
              We sent a 6-digit code to {email}. It is valid for a short time.
            </AppText>
          </View>
          {codeError && <Banner tone="error" message={codeError} />}
          {requestCode.isError && (
            <Banner tone="error" message={describeError(requestCode.error)} />
          )}
          {resendNotice && !codeError && !requestCode.isError && (
            <Banner tone="info" message="We sent you a new code." />
          )}
          <CodeInput
            value={code}
            onChange={value => {
              setCode(value);
              setCodeError(null);
              setResendNotice(false);
            }}
            invalid={codeError !== null}
            autoFocus
          />
          {__DEV__ && env.mock.passwordReset && (
            <AppText variant="caption" color="secondary">
              Dev mock: use {MOCK_VALID_CODE} ({MOCK_EXPIRED_CODE} = expired).
            </AppText>
          )}
          <Button
            title="Verify code"
            testID="forgot-verify"
            disabled={code.length < CODE_LENGTH}
            loading={verifyCode.isPending}
            onPress={checkCode}
          />
          <Button
            variant="text"
            testID="forgot-resend"
            title={
              resend.remaining > 0
                ? `Resend code in ${resend.remaining} s`
                : 'Resend code'
            }
            disabled={resend.remaining > 0}
            loading={requestCode.isPending}
            onPress={resendCode}
          />
        </>
      )}

      {step === 'password' && (
        <>
          <View style={styles.intro}>
            <AppText variant="title">Choose a new password</AppText>
            <AppText color="secondary">
              You will use it the next time you log in.
            </AppText>
          </View>
          {resetPassword.isError && (
            <Banner tone="error" message={describeError(resetPassword.error)} />
          )}
          <Controller
            control={passwordFormState.control}
            name="password"
            render={({ field, fieldState }) => (
              <TextField
                label="New password"
                testID="forgot-password"
                password
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                textContentType="newPassword"
              />
            )}
          />
          <PasswordChecklist password={newPassword} />
          <Controller
            control={passwordFormState.control}
            name="confirm"
            render={({ field, fieldState }) => (
              <TextField
                label="Repeat new password"
                testID="forgot-confirm"
                password
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => savePassword()}
              />
            )}
          />
          <Button
            title="Save password"
            testID="forgot-save"
            loading={resetPassword.isPending}
            onPress={savePassword}
          />
          {resetPassword.isError && (
            <Button
              variant="text"
              title="Request a new code"
              onPress={() => {
                resetPassword.reset();
                setCode('');
                setStep('email');
              }}
            />
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  intro: {
    gap: theme.spacing.sm,
  },
});
