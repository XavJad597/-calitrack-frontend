/**
 * Render tests for the onboarding steps that contain real UI logic.
 * They run in Jest (no emulator): they check text, validation messages and interaction.
 */
import React from 'react';
import TestRenderer, {
  act,
  type ReactTestInstance,
  type ReactTestRenderer,
} from 'react-test-renderer';
import { AccountStep } from '../src/features/onboarding/steps/AccountStep';
import { TargetStep } from '../src/features/onboarding/steps/TargetStep';
import type { ProfileInputs } from '../src/features/onboarding/types';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const texts = (node: ReactTestInstance): string[] =>
  node
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => n.children.filter(c => typeof c === 'string').join(''));

const allText = (renderer: ReactTestRenderer) =>
  texts(renderer.root).join(' | ');

/** Outermost element with this testID (the component that owns onPress / onChangeText). */
const byTestId = (renderer: ReactTestRenderer, id: string) =>
  renderer.root.findAll(n => n.props.testID === id)[0] as ReactTestInstance;

/** The native view for this testID (carries accessibilityState). */
const hostByTestId = (renderer: ReactTestRenderer, id: string) =>
  renderer.root.findAll(
    n => n.props.testID === id && typeof n.type === 'string',
  )[0] as ReactTestInstance;

const render = (element: React.ReactElement) => {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(element);
  });
  return renderer;
};

/** Types into a field; React Hook Form validates asynchronously, so wait for it. */
const type = (renderer: ReactTestRenderer, id: string, text: string) =>
  act(async () => {
    byTestId(renderer, id).props.onChangeText(text);
  });

const flush = () => act(async () => {});

// Born 1996, so 30 or 29 years old depending on the date: pick a date of birth
// that makes the age stable for years (the suggested kcal is checked loosely).
const inputs: ProfileInputs = {
  sex: 'female',
  dateOfBirth: '1990-01-01',
  heightCm: 165,
  weightKg: 65,
  activityLevel: 'moderate',
  objective: 'lose',
};

describe('TargetStep', () => {
  it('shows the suggested target, the three macros and the disclaimer', () => {
    const renderer = render(
      <TargetStep inputs={inputs} submitting={false} onStart={jest.fn()} />,
    );
    const text = allText(renderer);
    expect(text).toMatch(/kcal per day/);
    expect(text).toMatch(/Protein/);
    expect(text).toMatch(/Carbs/);
    expect(text).toMatch(/Fat/);
    expect(text).toMatch(/estimate, not medical advice/);
    const kcal = Number(
      texts(byTestId(renderer, 'target-kcal'))[0]?.replace(',', ''),
    );
    expect(kcal).toBeGreaterThan(1200);
    expect(kcal % 10).toBe(0);
  });

  it('passes the suggested target to onStart', () => {
    const onStart = jest.fn();
    const renderer = render(
      <TargetStep inputs={inputs} submitting={false} onStart={onStart} />,
    );
    const shown = Number(
      texts(byTestId(renderer, 'target-kcal'))[0]?.replace(',', ''),
    );
    act(() => byTestId(renderer, 'start-tracking').props.onPress());
    expect(onStart).toHaveBeenCalledWith(shown);
  });

  it('adjusting below the safe floor warns but does not block', () => {
    const onStart = jest.fn();
    const renderer = render(
      <TargetStep inputs={inputs} submitting={false} onStart={onStart} />,
    );
    const adjust = renderer.root.findAll(
      n =>
        n.props.accessibilityRole === 'button' &&
        texts(n).includes('Adjust target'),
    )[0] as ReactTestInstance;
    act(() => adjust.props.onPress());

    act(() => byTestId(renderer, 'custom-kcal').props.onChangeText('1000'));
    expect(allText(renderer)).toMatch(
      /below the usual safe minimum of 1,200 kcal/,
    );

    act(() => byTestId(renderer, 'start-tracking').props.onPress());
    expect(onStart).toHaveBeenCalledWith(1000);
  });

  it('an invalid own target disables Start tracking', () => {
    const renderer = render(
      <TargetStep inputs={inputs} submitting={false} onStart={jest.fn()} />,
    );
    const adjust = renderer.root.findAll(
      n =>
        n.props.accessibilityRole === 'button' &&
        texts(n).includes('Adjust target'),
    )[0] as ReactTestInstance;
    act(() => adjust.props.onPress());
    act(() => byTestId(renderer, 'custom-kcal').props.onChangeText('12'));
    expect(allText(renderer)).toMatch(/Enter a whole number from 800 to 6,000/);
    expect(
      hostByTestId(renderer, 'start-tracking').props.accessibilityState
        .disabled,
    ).toBe(true);
  });

  it('shows the error from creating the account', () => {
    const renderer = render(
      <TargetStep
        inputs={inputs}
        submitting={false}
        error="No connection to the server. Check your internet and try again."
        onStart={jest.fn()}
      />,
    );
    expect(allText(renderer)).toMatch(/No connection to the server/);
  });
});

describe('AccountStep', () => {
  it('empty form shows both validation messages and does not continue', async () => {
    const onContinue = jest.fn();
    const renderer = render(
      <AccountStep
        defaults={{ email: '', password: '' }}
        onContinue={onContinue}
      />,
    );
    await act(async () => {
      byTestId(renderer, 'step-continue').props.onPress();
    });
    await flush();
    expect(allText(renderer)).toMatch(/Enter your email/);
    expect(allText(renderer)).toMatch(/Enter a password/);
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('valid input continues with the trimmed email', async () => {
    const onContinue = jest.fn();
    const renderer = render(
      <AccountStep
        defaults={{ email: '', password: '' }}
        onContinue={onContinue}
      />,
    );
    await type(renderer, 'register-email', '  xavier@test.com ');
    await type(renderer, 'register-password', 'Test1234!');
    await act(async () => {
      byTestId(renderer, 'step-continue').props.onPress();
    });
    await flush();
    expect(onContinue).toHaveBeenCalledWith({
      email: 'xavier@test.com',
      password: 'Test1234!',
    });
  });

  it('shows a server error (email taken) under the email field', () => {
    const renderer = render(
      <AccountStep
        defaults={{ email: 'a@b.com', password: 'Test1234!' }}
        emailError="An account with this email already exists"
        onContinue={jest.fn()}
      />,
    );
    expect(allText(renderer)).toMatch(
      /An account with this email already exists/,
    );
  });

  it('the checklist reflects the typed password', async () => {
    const renderer = render(
      <AccountStep
        defaults={{ email: '', password: '' }}
        onContinue={jest.fn()}
      />,
    );
    const states = () =>
      renderer.root
        .findAll(
          n =>
            typeof n.type === 'string' &&
            typeof n.props.accessibilityLabel === 'string' &&
            /, (met|not met)$/.test(n.props.accessibilityLabel),
        )
        .map(n => n.props.accessibilityLabel as string);
    expect(states()).toEqual([
      '8 to 72 characters, not met',
      'At least one letter, not met',
      'At least one number, not met',
    ]);
    await type(renderer, 'register-password', 'abc12345');
    expect(states()).toEqual([
      '8 to 72 characters, met',
      'At least one letter, met',
      'At least one number, met',
    ]);
  });
});
