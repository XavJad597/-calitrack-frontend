import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../../../components/Button';
import { PasswordChecklist } from '../../../components/PasswordChecklist';
import { TextField } from '../../../components/TextField';
import { emailSchema, newPasswordSchema } from '../../auth/validation';
import { StepLayout } from './StepLayout';

const schema = z.object({ email: emailSchema, password: newPasswordSchema });
type AccountForm = z.infer<typeof schema>;

type AccountStepProps = {
  defaults: AccountForm;
  /** e.g. "An account with this email already exists" from the final step. */
  emailError?: string;
  passwordError?: string;
  onContinue: (values: AccountForm) => void;
};

/** Step 1 – Account: email + password with live rules checklist. */
export function AccountStep({
  defaults,
  emailError,
  passwordError,
  onContinue,
}: AccountStepProps) {
  const { control, handleSubmit } = useForm<AccountForm>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });
  const password = useWatch({ control, name: 'password' });
  const submit = handleSubmit(values => onContinue(values));

  return (
    <StepLayout
      title="Create your account"
      subtitle="You will use these to log in."
      actions={
        <Button title="Continue" testID="step-continue" onPress={submit} />
      }
    >
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="Email"
            testID="register-email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message ?? emailError}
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
        render={({ field, fieldState }) => (
          <TextField
            label="Password"
            testID="register-password"
            password
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message ?? passwordError}
            autoCapitalize="none"
            autoComplete="new-password"
            autoCorrect={false}
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={() => submit()}
          />
        )}
      />
      <PasswordChecklist password={password} />
    </StepLayout>
  );
}
