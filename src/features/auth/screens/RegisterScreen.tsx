import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { ApiError } from '../../../api/client';
import { describeError, fieldErrorsOf } from '../../../api/describeError';
import { BackLink } from '../../../components/BackLink';
import { Screen } from '../../../components/Screen';
import { StepProgress } from '../../../components/StepProgress';
import { theme } from '../../../theme/theme';
import { ACTIVITY_LEVELS, OBJECTIVES } from '../../onboarding/calorieTarget';
import {
  completeOnboarding,
  type OnboardingSession,
} from '../../onboarding/completeOnboarding';
import { profileApi } from '../../onboarding/profileApi';
import { AboutYouStep } from '../../onboarding/steps/AboutYouStep';
import { AccountStep } from '../../onboarding/steps/AccountStep';
import { ChoiceStep } from '../../onboarding/steps/ChoiceStep';
import { TargetStep } from '../../onboarding/steps/TargetStep';
import { UnderageStop } from '../../onboarding/steps/UnderageStop';
import { WeightStep } from '../../onboarding/steps/WeightStep';
import { profileInputsOf, type OnboardingData } from '../../onboarding/types';
import { register } from '../authApi';
import { useAuth } from '../AuthContext';

const TOTAL_STEPS = 6;

type AccountErrors = { email?: string; password?: string };

/** S03 – Registration & Onboarding (6 steps). The account is created on the last step. */
export function RegisterScreen() {
  const navigation = useNavigation();
  const { signIn, authorize } = useAuth();

  const [step, setStep] = useState(0); // 0-based
  const [data, setData] = useState<OnboardingData>({ email: '', password: '' });
  const [underage, setUnderage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finishError, setFinishError] = useState<string>();
  const [accountErrors, setAccountErrors] = useState<AccountErrors>({});
  const session = useRef<OnboardingSession>({});

  const update = (patch: Partial<OnboardingData>) =>
    setData(current => ({ ...current, ...patch }));
  const next = () => setStep(current => Math.min(current + 1, TOTAL_STEPS - 1));

  const goBack = useCallback(() => {
    if (submitting) {
      return;
    }
    if (underage) {
      setUnderage(false);
    } else if (step > 0) {
      setStep(current => current - 1);
    } else {
      navigation.goBack();
    }
  }, [navigation, step, submitting, underage]);

  // Android back button: previous step first, leave only from step 1.
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (step > 0 || underage || submitting) {
          goBack();
          return true;
        }
        return false;
      },
    );
    return () => subscription.remove();
  }, [goBack, step, submitting, underage]);

  const finish = async (targetKcal: number) => {
    const inputs = profileInputsOf(data);
    if (!inputs) {
      return;
    }
    setSubmitting(true);
    setFinishError(undefined);
    try {
      await completeOnboarding(
        { register, profileApi, signIn, authorize },
        session.current,
        { email: data.email, password: data.password },
        { ...inputs, targetKcal },
      );
      // Signed in: the navigator now shows the app, nothing more to do here.
    } catch (error) {
      const fields = fieldErrorsOf(error);
      if (
        error instanceof ApiError &&
        (error.status === 409 || fields.email || fields.password)
      ) {
        // Problem with the account details: send the user back to step 1.
        setAccountErrors({
          email: error.status === 409 ? error.message : fields.email,
          password: fields.password,
        });
        setStep(0);
      } else {
        setFinishError(describeError(error));
      }
      setSubmitting(false);
    }
  };

  const inputs = profileInputsOf(data);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.header}>
        <BackLink onPress={goBack} />
        {!underage && <StepProgress step={step + 1} total={TOTAL_STEPS} />}
      </View>

      {underage ? (
        <UnderageStop
          onChangeDate={() => setUnderage(false)}
          onBackToLogin={() => navigation.goBack()}
        />
      ) : step === 0 ? (
        <AccountStep
          defaults={{ email: data.email, password: data.password }}
          emailError={accountErrors.email}
          passwordError={accountErrors.password}
          onContinue={values => {
            setAccountErrors({});
            update(values);
            next();
          }}
        />
      ) : step === 1 ? (
        <AboutYouStep
          defaults={data}
          onUnderage={() => setUnderage(true)}
          onContinue={values => {
            update(values);
            next();
          }}
        />
      ) : step === 2 ? (
        <WeightStep
          defaultWeightKg={data.weightKg}
          onContinue={weightKg => {
            update({ weightKg });
            next();
          }}
        />
      ) : step === 3 ? (
        <ChoiceStep
          title="How active are you?"
          subtitle="Think of a normal week, not your best one."
          options={ACTIVITY_LEVELS.map(a => ({
            id: a.id,
            title: a.title,
            description: a.example,
          }))}
          selected={data.activityLevel}
          onSelect={activityLevel => update({ activityLevel })}
          onContinue={next}
        />
      ) : step === 4 ? (
        <ChoiceStep
          title="What is your goal?"
          options={OBJECTIVES.map(o => ({
            id: o.id,
            title: o.title,
            description: o.description,
          }))}
          selected={data.objective}
          onSelect={objective => update({ objective })}
          onContinue={next}
        />
      ) : inputs ? (
        <TargetStep
          inputs={inputs}
          submitting={submitting}
          error={finishError}
          onStart={finish}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
});
