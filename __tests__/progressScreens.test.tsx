/**
 * S10 Progress and the Add weight sheet through the real components and hooks.
 * Only the network and navigation are faked.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';
import { ApiError } from '../src/api/client';
import { addDays, toDateKey } from '../src/features/diary/dates';
import { getProfile } from '../src/features/profile/profileDetailsApi';
import { AddWeightScreen } from '../src/features/progress/screens/AddWeightScreen';
import { ProgressScreen } from '../src/features/progress/screens/ProgressScreen';
import {
  addWeight,
  deleteWeight,
  getWeights,
  type WeightEntry,
} from '../src/features/progress/weightApi';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockShow = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
  useFocusEffect: (effect: () => void | (() => void)) =>
    require('react').useEffect(effect, [effect]),
}));
// Same object every render, like the real provider's memoized value.
jest.mock('../src/components/SnackbarProvider', () => {
  const snackbar = {
    show: (options: unknown) => mockShow(options),
    dismiss: jest.fn(),
  };
  return { useSnackbar: () => snackbar };
});
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('../src/features/progress/weightApi');
jest.mock('../src/features/profile/profileDetailsApi');

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const getWeightsMock = getWeights as jest.MockedFunction<typeof getWeights>;
const addWeightMock = addWeight as jest.MockedFunction<typeof addWeight>;
const deleteWeightMock = deleteWeight as jest.MockedFunction<
  typeof deleteWeight
>;
const getProfileMock = getProfile as jest.MockedFunction<typeof getProfile>;

const todayKey = toDateKey(new Date());
const daysAgo = (days: number) => addDays(todayKey, -days);
const entry = (
  id: number,
  days: number,
  weightKg: number,
  note: string | null = null,
): WeightEntry => ({ id, measuredOn: daysAgo(days), weightKg, note });

// 70.6 kg at 165 cm: BMI 25.9 (the spec's example).
const THREE_WEIGH_INS = [
  entry(3, 2, 70.6, 'after run'),
  entry(2, 7, 71.2),
  entry(1, 14, 72.0),
];
const PROFILE = { heightCm: 165 } as Awaited<ReturnType<typeof getProfile>>;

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

const byId = (renderer: ReactTestRenderer, id: string) =>
  renderer.root.findAll(node => node.props.testID === id)[0] as
    | ReactTestInstance
    | undefined;
const byTitle = (renderer: ReactTestRenderer, title: string) =>
  renderer.root.findAll(node => node.props.title === title)[0] as
    | ReactTestInstance
    | undefined;

describe('Progress screen (S10)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    getProfileMock.mockResolvedValue(PROFILE);
  });
  afterEach(async () => {
    await act(async () => {
      mounted.splice(0).forEach(renderer => renderer.unmount());
    });
  });

  it('shows current weight, change, BMI with its band and the history', async () => {
    getWeightsMock.mockResolvedValue(THREE_WEIGH_INS);

    const texts = textsOf(await mount(<ProgressScreen />));

    expect(texts).toEqual(
      expect.arrayContaining([
        'Current weight',
        '70.6',
        '−1.4 kg since you started',
        'BMI',
        '25.9',
        'Overweight',
        'under 18.5',
        '18.5 – 24.9',
        '25 – 29.9',
        '30 or more',
        'BMI is a screening indicator, not a diagnosis.',
        '30 days',
        'All',
        'History',
        '70.6 kg',
        '71.2 kg',
        '72.0 kg',
        'after run',
      ]),
    );
  });

  it('with a single weigh-in hides the chart and says what to do', async () => {
    getWeightsMock.mockResolvedValue([entry(1, 0, 72)]);

    const texts = textsOf(await mount(<ProgressScreen />));

    expect(texts).toContain('Your first weigh-in');
    expect(texts).toContain('Add another weigh-in to see your progress.');
    expect(texts).not.toContain('30 days');
  });

  it('invites the first weigh-in when there is none', async () => {
    getWeightsMock.mockResolvedValue([]);

    const renderer = await mount(<ProgressScreen />);

    expect(textsOf(renderer)).toContain('No weigh-ins yet');
    await act(async () => byTitle(renderer, 'Add weight')?.props.onPress());
    expect(mockNavigate).toHaveBeenCalledWith('AddWeight');
  });

  it('explains the missing BMI when the profile has no height', async () => {
    getWeightsMock.mockResolvedValue(THREE_WEIGH_INS);
    getProfileMock.mockRejectedValue(
      new ApiError(404, 'Profile not set up yet'),
    );

    const texts = textsOf(await mount(<ProgressScreen />));

    expect(texts).toContain(
      'BMI needs your height, and your profile does not have one yet.',
    );
    expect(texts).toContain('70.6');
  });

  it('shows the error with a retry when the weights cannot be loaded', async () => {
    getWeightsMock.mockRejectedValue(new ApiError(0, 'No connection'));

    const renderer = await mount(<ProgressScreen />);

    expect(textsOf(renderer)).toContain(
      'No connection to the server. Check your internet and try again.',
    );
    getWeightsMock.mockResolvedValue(THREE_WEIGH_INS);
    await act(async () => byTitle(renderer, 'Try again')?.props.onPress());
    await settle();
    expect(textsOf(renderer)).toContain('70.6');
  });

  it('hides a deleted weigh-in at once, offers undo and waits before deleting', async () => {
    getWeightsMock.mockResolvedValue(THREE_WEIGH_INS);
    const renderer = await mount(<ProgressScreen />);
    const row = renderer.root.findAll(
      node =>
        node.props.accessibilityActions !== undefined &&
        String(node.props.accessibilityActions[0]?.label).includes('71.2'),
    )[0] as ReactTestInstance;

    await act(async () =>
      row.props.onAccessibilityAction({
        nativeEvent: { actionName: 'delete' },
      }),
    );

    expect(textsOf(renderer)).not.toContain('71.2 kg');
    expect(mockShow).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Weigh-in deleted',
        actionLabel: 'Undo',
      }),
    );
    expect(deleteWeightMock).not.toHaveBeenCalled();
  });
});

describe('Add weight sheet', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });
  afterEach(async () => {
    await act(async () => {
      mounted.splice(0).forEach(renderer => renderer.unmount());
    });
  });

  const typeWeight = (renderer: ReactTestRenderer, text: string) =>
    act(async () => byId(renderer, 'weight-input')?.props.onChangeText(text));
  const save = (renderer: ReactTestRenderer) =>
    act(async () => byId(renderer, 'save-weight')?.props.onPress());

  it('saves the weight for today, confirms and closes', async () => {
    addWeightMock.mockResolvedValue(entry(9, 0, 72.5));
    const renderer = await mount(<AddWeightScreen />);

    await typeWeight(renderer, '72,5');
    await save(renderer);
    await settle();

    expect(addWeightMock).toHaveBeenCalledWith({
      measuredOn: todayKey,
      weightKg: 72.5,
    });
    expect(mockShow).toHaveBeenCalledWith({ message: 'Weight saved' });
    expect(mockGoBack).toHaveBeenCalled();
  });

  it('sends a trimmed note along', async () => {
    addWeightMock.mockResolvedValue(entry(9, 0, 72));
    const renderer = await mount(<AddWeightScreen />);

    await typeWeight(renderer, '72');
    await act(async () =>
      renderer.root
        .findAll(node => node.props.accessibilityLabel === 'Note (optional)')[0]
        ?.props.onChangeText('  morning '),
    );
    await save(renderer);
    await settle();

    expect(addWeightMock).toHaveBeenCalledWith({
      measuredOn: todayKey,
      weightKg: 72,
      note: 'morning',
    });
  });

  it('refuses an out-of-range weight without calling the server', async () => {
    const renderer = await mount(<AddWeightScreen />);

    await typeWeight(renderer, '12');
    await save(renderer);
    await settle();

    expect(textsOf(renderer)).toContain('Enter a weight between 30 and 300 kg');
    expect(addWeightMock).not.toHaveBeenCalled();
    expect(mockGoBack).not.toHaveBeenCalled();
  });

  it('shows the field message from the server instead of "Validation failed"', async () => {
    addWeightMock.mockRejectedValue(
      new ApiError(400, 'Validation failed', {
        errors: { weightKg: 'Weight can have one decimal' },
      }),
    );
    const renderer = await mount(<AddWeightScreen />);

    await typeWeight(renderer, '72.5');
    await save(renderer);
    await settle();

    expect(textsOf(renderer)).toContain('Weight can have one decimal');
    expect(mockGoBack).not.toHaveBeenCalled();
  });
});
