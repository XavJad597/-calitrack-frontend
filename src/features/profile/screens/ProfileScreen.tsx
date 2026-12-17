import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { version as appVersion } from '../../../../package.json';
import { ApiError } from '../../../api/client';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Screen } from '../../../components/Screen';
import { Skeleton } from '../../../components/Skeleton';
import { theme } from '../../../theme/theme';
import { useAuth } from '../../auth/AuthContext';
import { formatKcal } from '../../diary/format';
import { useGoal } from '../../diary/queries';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsSection } from '../components/SettingsSection';
import {
  activityLabel,
  formatBirthDate,
  formatHeight,
  objectiveLabel,
  sexLabel,
} from '../profileFormat';
import { useMe, useProfile } from '../queries';

/** S11 – Profile & Settings: who you are, your goals, About, log out and delete account. */
export function ProfileScreen() {
  const navigation = useNavigation();
  const { signOut } = useAuth();
  const me = useMe();
  const profile = useProfile();
  const goal = useGoal();

  const profileMissing =
    profile.error instanceof ApiError && profile.error.status === 404;
  const profileFailed = profile.isError && !profileMissing;

  return (
    <Screen scroll>
      <AppText variant="title">Profile</AppText>

      {profile.isPending ? (
        <>
          <Skeleton height={250} />
          <Skeleton height={200} />
        </>
      ) : profileFailed ? (
        <View style={styles.errorBlock}>
          <Banner tone="error" message={describeError(profile.error)} />
          <Button
            variant="secondary"
            title="Try again"
            onPress={() => {
              profile.refetch();
              goal.refetch();
            }}
          />
        </View>
      ) : (
        <>
          <SettingsSection title="Profile">
            <SettingsRow label="Email" value={me.data?.email} />
            {profile.data?.displayName ? (
              <SettingsRow label="Name" value={profile.data.displayName} />
            ) : null}
            {profile.data ? (
              <>
                <SettingsRow label="Sex" value={sexLabel(profile.data.sex)} />
                <SettingsRow
                  label="Date of birth"
                  value={formatBirthDate(profile.data.dateOfBirth)}
                />
                <SettingsRow
                  label="Height"
                  value={formatHeight(profile.data.heightCm)}
                />
                <SettingsRow
                  label="Activity level"
                  value={activityLabel(profile.data.activityLevel)}
                />
              </>
            ) : null}
          </SettingsSection>

          {profileMissing ? (
            <Card>
              <AppText color="secondary">
                Your profile is not set up yet, so there are no goals to show.
              </AppText>
            </Card>
          ) : profile.data && goal.data ? (
            <SettingsSection title="Goals">
              <SettingsRow
                label="Objective"
                value={objectiveLabel(profile.data.objective)}
              />
              <SettingsRow
                label="Suggested target"
                value={`${formatKcal(goal.data.suggestedKcal)} kcal`}
              />
              <SettingsRow
                label="Daily target"
                value={`${formatKcal(goal.data.targetKcal)} kcal`}
                onPress={() => navigation.navigate('EditGoals')}
              />
              <SettingsRow
                label="Protein / carbs / fat"
                value={`${goal.data.proteinG} / ${goal.data.carbsG} / ${goal.data.fatG} g`}
              />
            </SettingsSection>
          ) : null}
        </>
      )}

      <SettingsSection title="Recipes">
        <SettingsRow
          label="My recipes"
          onPress={() => navigation.navigate('Recipes')}
        />
      </SettingsSection>

      <SettingsSection title="About">
        <SettingsRow label="Open source" value="MIT licence" />
        <SettingsRow label="Food data from Open Food Facts (ODbL)" />
        <SettingsRow label="App version" value={appVersion} />
      </SettingsSection>

      <View style={styles.account}>
        <Button variant="secondary" title="Log out" onPress={signOut} />
        <SettingsRow
          tone="danger"
          label="Delete account"
          onPress={() => navigation.navigate('DeleteAccount')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  errorBlock: {
    gap: theme.spacing.md,
  },
  account: {
    gap: theme.spacing.sm,
  },
});
