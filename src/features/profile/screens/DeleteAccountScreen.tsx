import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { describeError } from '../../../api/describeError';
import { AppText } from '../../../components/AppText';
import { Banner } from '../../../components/Banner';
import { Button } from '../../../components/Button';
import { Card } from '../../../components/Card';
import { Screen } from '../../../components/Screen';
import { useSnackbar } from '../../../components/SnackbarProvider';
import { TextField } from '../../../components/TextField';
import { theme } from '../../../theme/theme';
import { useAuth } from '../../auth/AuthContext';
import { DELETE_CONFIRMATION_WORD } from '../accountApi';
import { isDeleteConfirmed } from '../profileFormat';
import { useDeleteAccount } from '../queries';

const DELETED_ITEMS = [
  'Your profile and goals',
  'Your food diary and weigh-ins',
  'Your recipes, notes and private foods',
  'Your login',
];

/** S11 – Delete account: says what goes, and asks for the word DELETE before it happens. */
export function DeleteAccountScreen() {
  const navigation = useNavigation();
  const snackbar = useSnackbar();
  const { signOut } = useAuth();
  const deleteAccount = useDeleteAccount();
  const [typed, setTyped] = useState('');

  const confirm = () =>
    deleteAccount.mutate(undefined, {
      onSuccess: async () => {
        snackbar.show({ message: 'Your account was deleted' });
        await signOut();
      },
    });

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View style={styles.header}>
        <AppText variant="title" style={styles.title}>
          Delete account
        </AppText>
        <Button
          variant="text"
          title="Cancel"
          onPress={() => navigation.goBack()}
        />
      </View>

      <Card>
        <AppText variant="heading">This permanently deletes</AppText>
        {DELETED_ITEMS.map(item => (
          <AppText key={item}>• {item}</AppText>
        ))}
        <AppText color="secondary" style={styles.note}>
          Foods you shared with the community stay available to everyone,
          without your name on them.
        </AppText>
        <AppText variant="label">This cannot be undone.</AppText>
      </Card>

      {deleteAccount.error ? (
        <Banner tone="error" message={describeError(deleteAccount.error)} />
      ) : null}

      <TextField
        testID="delete-confirm-input"
        label={`Type ${DELETE_CONFIRMATION_WORD} to confirm`}
        value={typed}
        onChangeText={setTyped}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        returnKeyType="done"
      />

      <Button
        testID="delete-account-button"
        tone="danger"
        title="Delete my account"
        disabled={!isDeleteConfirmed(typed)}
        loading={deleteAccount.isPending}
        onPress={confirm}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  title: {
    flex: 1,
  },
  note: {
    marginTop: theme.spacing.sm,
  },
});
