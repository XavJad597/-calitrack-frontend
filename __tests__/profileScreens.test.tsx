/**
 * S11 Profile and Delete account through the real components and hooks.
 * Only the network, navigation and the auth context are faked.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';
import { version as appVersion } from '../package.json';
import { ApiError } from '../src/api/client';
import { deleteAccount } from '../src/features/profile/accountApi';
import { getGoal } from '../src/features/profile/goalApi';
import { getMe, getProfile } from '../src/features/profile/profileDetailsApi';
import { DeleteAccountScreen } from '../src/features/profile/screens/DeleteAccountScreen';
import { ProfileScreen } from '../src/features/profile/screens/ProfileScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockShow = jest.fn();
const mockSignOut = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
  useFocusEffect: (effect: () => void | (() => void)) =>
    require('react').useEffect(effect, [effect]),
}));
jest.mock('../src/components/SnackbarProvider', () => {
  const snackbar = {
    show: (options: unknown) => mockShow(options),
    dismiss: jest.fn(),
  };
  return { useSnackbar: () => snackbar };
});
jest.mock('../src/features/auth/AuthContext', () => ({
  useAuth: () => ({ signOut: mockSignOut }),
}));
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('../src/features/profile/accountApi', () => ({
  ...jest.requireActual('../src/features/profile/accountApi'),
  deleteAccount: jest.fn(),
}));
jest.mock('../src/features/profile/profileDetailsApi');
jest.mock('../src/features/profile/goalApi');

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const getMeMock = getMe as jest.MockedFunction<typeof getMe>;
const getProfileMock = getProfile as jest.MockedFunction<typeof getProfile>;
const getGoalMock = getGoal as jest.MockedFunction<typeof getGoal>;
const deleteAccountMock = deleteAccount as jest.MockedFunction<
  typeof deleteAccount
>;

const PROFILE = {
  displayName: null,
  sex: 'female',
  dateOfBirth: '1995-06-15',
  heightCm: 170,
  weightKg: 71.4,
  activityLevel: 'light',
  objective: 'lose',
};
const GOAL = {
  effectiveFrom: '2026-12-01',
  targetKcal: 1700,
  suggestedKcal: 1640,
  minKcal: 1200,
  proteinG: 106,
  carbsG: 191,
  fatG: 57,
};

const mounted: ReactTestRenderer[] = [];

async function mount(element: React.ReactElement) {
  // gcTime Infinity: no 5-minute cleanup timers that keep Jest alive after the tests.
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { gcTime: Infinity },
    },
  });
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <SafeAreaProvider>
        <QueryClientProvider client={client}>{element}</QueryClientProvider>
      </SafeAreaProvider>,
    );
  });
  mounted.push(renderer);
  await settle();
  return renderer;
}

const settle = () =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });

const textsOf = (renderer: ReactTestRenderer) =>
  renderer.root
    .findAll(node => (node.type as unknown) === 'Text')
    .map(node => node.children.filter(c => typeof c === 'string').join(''));

const byLabel = (renderer: ReactTestRenderer, label: string) =>
  renderer.root.findAll(node => node.props.accessibilityLabel === label)[0] as
    | ReactTestInstance
    | undefined;
const byId = (renderer: ReactTestRenderer, id: string) =>
  renderer.root.findAll(node => node.props.testID === id)[0] as
    | ReactTestInstance
    | undefined;
const byTitle = (renderer: ReactTestRenderer, title: string) =>
  renderer.root.findAll(node => node.props.title === title)[0] as
    | ReactTestInstance
    | undefined;

const press = (node: ReactTestInstance | undefined) =>
  act(async () => node?.props.onPress());

beforeEach(() => {
  jest.resetAllMocks();
  mockSignOut.mockResolvedValue(undefined);
});
afterEach(async () => {
  await act(async () => {
    mounted.splice(0).forEach(renderer => renderer.unmount());
  });
});

describe('Profile screen (S11)', () => {
  beforeEach(() => {
    getMeMock.mockResolvedValue({ id: 'u1', email: 'ana@example.test' });
    getProfileMock.mockResolvedValue(PROFILE);
    getGoalMock.mockResolvedValue(GOAL);
  });

  it('shows who you are, your goals and the About lines', async () => {
    const texts = textsOf(await mount(<ProfileScreen />));

    expect(texts).toEqual(
      expect.arrayContaining([
        'ana@example.test',
        'Female',
        '15 Jun 1995',
        '170 cm',
        'Lightly active',
        'Lose weight',
        '1,640 kcal',
        '1,700 kcal',
        '106 / 191 / 57 g',
        'MIT licence',
        'Food data from Open Food Facts (ODbL)',
        appVersion,
      ]),
    );
  });

  it('opens goals, recipes and the delete flow, and logs out', async () => {
    const renderer = await mount(<ProfileScreen />);

    await press(byLabel(renderer, 'Daily target: 1,700 kcal'));
    await press(byLabel(renderer, 'My recipes'));
    await press(byLabel(renderer, 'Delete account'));
    await press(byTitle(renderer, 'Log out'));

    expect(mockNavigate.mock.calls).toEqual([
      ['EditGoals'],
      ['Recipes'],
      ['DeleteAccount'],
    ]);
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('without a profile still offers About, log out and delete', async () => {
    getProfileMock.mockRejectedValue(
      new ApiError(404, 'Profile not set up yet'),
    );
    getGoalMock.mockRejectedValue(new ApiError(404, 'Profile not set up yet'));

    const renderer = await mount(<ProfileScreen />);
    const texts = textsOf(renderer);

    expect(texts).toContain('ana@example.test');
    expect(texts).toContain(
      'Your profile is not set up yet, so there are no goals to show.',
    );
    expect(byLabel(renderer, 'Delete account')).toBeDefined();
    expect(byTitle(renderer, 'Log out')).toBeDefined();
    expect(texts).not.toContain('Goals');
  });

  it('shows a retry when the profile cannot be loaded', async () => {
    getProfileMock.mockRejectedValue(new ApiError(0, 'No connection'));

    const renderer = await mount(<ProfileScreen />);

    expect(textsOf(renderer)).toContain(
      'No connection to the server. Check your internet and try again.',
    );
    expect(byTitle(renderer, 'Try again')).toBeDefined();
  });
});

describe('Delete account screen (S11)', () => {
  const typeIn = (renderer: ReactTestRenderer, text: string) =>
    act(async () =>
      byId(renderer, 'delete-confirm-input')?.props.onChangeText(text),
    );
  const isDisabled = (renderer: ReactTestRenderer) =>
    byId(renderer, 'delete-account-button')?.props.disabled;

  it('explains what is deleted and what stays', async () => {
    const texts = textsOf(await mount(<DeleteAccountScreen />));

    expect(texts).toEqual(
      expect.arrayContaining([
        'This permanently deletes',
        '• Your profile and goals',
        '• Your food diary and weigh-ins',
        'This cannot be undone.',
      ]),
    );
    expect(texts.join(' ')).toContain(
      'Foods you shared with the community stay',
    );
  });

  it('keeps the button disabled until exactly DELETE is typed', async () => {
    const renderer = await mount(<DeleteAccountScreen />);
    expect(isDisabled(renderer)).toBe(true);

    await typeIn(renderer, 'delete');
    expect(isDisabled(renderer)).toBe(true);

    await typeIn(renderer, 'DELETE');
    expect(isDisabled(renderer)).toBe(false);
  });

  it('deletes the account, says so and signs out', async () => {
    deleteAccountMock.mockResolvedValue(undefined);
    const renderer = await mount(<DeleteAccountScreen />);
    await typeIn(renderer, 'DELETE');

    await press(byId(renderer, 'delete-account-button'));
    await settle();

    expect(deleteAccountMock).toHaveBeenCalledTimes(1);
    expect(mockShow).toHaveBeenCalledWith({
      message: 'Your account was deleted',
    });
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('keeps the user signed in and shows the error when the server refuses', async () => {
    deleteAccountMock.mockRejectedValue(new ApiError(0, 'No connection'));
    const renderer = await mount(<DeleteAccountScreen />);
    await typeIn(renderer, 'DELETE');

    await press(byId(renderer, 'delete-account-button'));
    await settle();

    expect(textsOf(renderer)).toContain(
      'No connection to the server. Check your internet and try again.',
    );
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(mockShow).not.toHaveBeenCalled();
  });

  it('goes back on Cancel without deleting anything', async () => {
    const renderer = await mount(<DeleteAccountScreen />);

    await press(byTitle(renderer, 'Cancel'));

    expect(mockGoBack).toHaveBeenCalled();
    expect(deleteAccountMock).not.toHaveBeenCalled();
  });
});
