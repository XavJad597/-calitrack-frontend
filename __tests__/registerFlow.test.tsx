/**
 * Whole sign-up through the real navigator and screens: Welcome -> Create account ->
 * six onboarding steps -> Start tracking -> signed in. Only the network and the keychain are faked.
 */
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';
import { queryClient } from '../src/api/queryClient';
import { AuthProvider } from '../src/features/auth/AuthContext';
import { RootNavigator } from '../src/navigation/RootNavigator';

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn().mockResolvedValue(true),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));
// The profile endpoint is real now (env.mock.profile = false); this test keeps the in-memory profile API
// so it only has to fake the auth calls.
jest.mock('../src/features/onboarding/profileApi', () => {
  const actual = jest.requireActual('../src/features/onboarding/profileApi');
  return { ...actual, profileApi: actual.createMockProfileApi(0) };
});
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const fetchMock = jest.fn();
const json = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response);

/** Requests to the API, ignoring the dev-only backend status ping on S01. */
const apiCalls = () =>
  fetchMock.mock.calls.filter(
    ([url]) => !String(url).endsWith('/actuator/health'),
  ) as [string, RequestInit][];

const mounted: ReactTestRenderer[] = [];

const find = (r: ReactTestRenderer, test: (n: ReactTestInstance) => boolean) =>
  r.root.findAll(test)[0];
const byId = (r: ReactTestRenderer, id: string) =>
  find(r, n => n.props.testID === id) as ReactTestInstance;
const byTitle = (r: ReactTestRenderer, title: string) =>
  find(r, n => n.props.title === title) as ReactTestInstance;
const textOf = (r: ReactTestRenderer) =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => n.children.filter(c => typeof c === 'string').join(''))
    .join(' | ');

const press = (node: ReactTestInstance | undefined) =>
  act(async () => {
    node?.props.onPress();
  });
const type = (r: ReactTestRenderer, id: string, text: string) =>
  act(async () => {
    byId(r, id).props.onChangeText(text);
  });
const wait = (ms: number) =>
  act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, ms));
  });

async function mountApp() {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = TestRenderer.create(
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>,
    );
  });
  await wait(20); // AuthProvider restores the (empty) session
  mounted.push(r);
  return r;
}

async function fillAccount(r: ReactTestRenderer) {
  await type(r, 'register-email', 'xavier@test.com');
  await type(r, 'register-password', 'Test1234!');
  await press(byId(r, 'step-continue'));
}

async function fillAboutYou(r: ReactTestRenderer, year: string) {
  await press(byTitle(r, 'Female'));
  await type(r, 'dob-day', '15');
  await type(r, 'dob-month', '6');
  await type(r, 'dob-year', year);
  await type(r, 'height', '165');
  await press(byId(r, 'step-continue'));
}

describe('sign-up flow', () => {
  afterAll(() => {
    queryClient.clear(); // drops react-query's garbage-collection timers
  });

  afterEach(() => {
    mounted.splice(0).forEach(renderer => act(() => renderer.unmount()));
  });

  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    queryClient.clear();
  });

  it('S01 shows the login screen first', async () => {
    const r = await mountApp();
    const text = textOf(r);
    expect(text).toMatch(/CaliTrack/);
    expect(text).toMatch(/including roti and bami/);
    expect(text).toMatch(/Free & open source/);
  });

  it('S01 login: wrong credentials show the server message in a banner', async () => {
    fetchMock.mockResolvedValue(
      json(401, { message: 'Invalid email or password' }),
    );
    const r = await mountApp();
    await type(r, 'login-email', 'xavier@test.com');
    await type(r, 'login-password', 'Wrong1234');
    await press(byId(r, 'login-submit'));
    await wait(20);
    expect(textOf(r)).toMatch(/Invalid email or password/);
    const [url, init] = apiCalls()[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/auth\/login$/);
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'xavier@test.com',
      password: 'Wrong1234',
    });
  });

  it('S01 login: empty form shows inline errors and sends nothing', async () => {
    const r = await mountApp();
    await press(byId(r, 'login-submit'));
    await wait(20);
    expect(textOf(r)).toMatch(/Enter your email/);
    expect(textOf(r)).toMatch(/Enter your password/);
    expect(apiCalls()).toHaveLength(0);
  });

  it('S01 login: no connection shows a friendly message', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    const r = await mountApp();
    await type(r, 'login-email', 'xavier@test.com');
    await type(r, 'login-password', 'Test1234!');
    await press(byId(r, 'login-submit'));
    await wait(20);
    expect(textOf(r)).toMatch(/No connection to the server/);
  });

  it('S03 completes all six steps and signs in', async () => {
    fetchMock.mockResolvedValue(
      json(201, {
        accessToken: 'access',
        refreshToken: 'refresh',
        expiresIn: 900,
      }),
    );
    const r = await mountApp();
    await press(byTitle(r, 'Create account'));

    expect(textOf(r)).toMatch(/Step 1 of 6/);
    await fillAccount(r);

    expect(textOf(r)).toMatch(/Step 2 of 6/);
    await fillAboutYou(r, '1990');

    expect(textOf(r)).toMatch(/Step 3 of 6/);
    await type(r, 'weight', '65');
    await press(byId(r, 'step-continue'));

    expect(textOf(r)).toMatch(/Step 4 of 6/);
    // Continue is disabled until a card is chosen
    expect(byId(r, 'step-continue').props.disabled).toBe(true);
    await press(byId(r, 'option-moderate'));
    expect(byId(r, 'step-continue').props.disabled).toBe(false);
    await press(byId(r, 'step-continue'));

    expect(textOf(r)).toMatch(/Step 5 of 6/);
    await press(byId(r, 'option-lose'));
    await press(byId(r, 'step-continue'));

    expect(textOf(r)).toMatch(/Step 6 of 6/);
    expect(textOf(r)).toMatch(/kcal per day/);
    expect(apiCalls()).toHaveLength(0); // nothing is sent before the last step

    await press(byId(r, 'start-tracking'));
    await wait(500); // mock profile save takes 300 ms

    const [url, init] = apiCalls()[0] as [string, RequestInit];
    expect(url).toMatch(/\/api\/auth\/register$/);
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'xavier@test.com',
      password: 'Test1234!',
    });
    // Signed in: the login/onboarding screens are gone, the tabs are there.
    expect(textOf(r)).not.toMatch(/Step 6 of 6/);
    expect(textOf(r)).toMatch(/Home/);
  });

  it('S03 stops under-18 users and lets them change the date', async () => {
    const r = await mountApp();
    await press(byTitle(r, 'Create account'));
    await fillAccount(r);
    const thisYear = new Date().getFullYear();
    await fillAboutYou(r, String(thisYear - 10));

    expect(textOf(r)).toMatch(/CaliTrack is for adults 18\+ for now/);
    expect(textOf(r)).not.toMatch(/Step 3 of 6/);

    await press(byTitle(r, 'Change date of birth'));
    expect(textOf(r)).toMatch(/Step 2 of 6/);
    expect(apiCalls()).toHaveLength(0); // no account for under-18s
  });

  it('S03 validates the date of birth before continuing', async () => {
    const r = await mountApp();
    await press(byTitle(r, 'Create account'));
    await fillAccount(r);
    await press(byTitle(r, 'Female'));
    await type(r, 'dob-day', '31');
    await type(r, 'dob-month', '2');
    await type(r, 'dob-year', '1990');
    await type(r, 'height', '165');
    await press(byId(r, 'step-continue'));
    await wait(20);
    expect(textOf(r)).toMatch(/That date does not exist/);
    expect(textOf(r)).toMatch(/Step 2 of 6/);
  });

  it('S03 a taken email sends the user back to step 1 with the message', async () => {
    fetchMock.mockResolvedValue(
      json(409, { message: 'An account with this email already exists' }),
    );
    const r = await mountApp();
    await press(byTitle(r, 'Create account'));
    await fillAccount(r);
    await fillAboutYou(r, '1990');
    await type(r, 'weight', '65');
    await press(byId(r, 'step-continue'));
    await press(byId(r, 'option-moderate'));
    await press(byId(r, 'step-continue'));
    await press(byId(r, 'option-lose'));
    await press(byId(r, 'step-continue'));
    await press(byId(r, 'start-tracking'));
    await wait(50);

    expect(textOf(r)).toMatch(/Step 1 of 6/);
    expect(textOf(r)).toMatch(/An account with this email already exists/);
  });

  it('S03 going back keeps what was entered', async () => {
    const r = await mountApp();
    await press(byTitle(r, 'Create account'));
    await fillAccount(r);
    await fillAboutYou(r, '1990');
    await type(r, 'weight', '70.5');
    await press(byId(r, 'step-continue'));
    // back from step 4 to step 3
    await press(
      find(
        r,
        n => n.props.accessibilityLabel === 'Go back',
      ) as ReactTestInstance,
    );
    expect(textOf(r)).toMatch(/Step 3 of 6/);
    expect(byId(r, 'weight').props.value).toBe('70.5');
  });
});
