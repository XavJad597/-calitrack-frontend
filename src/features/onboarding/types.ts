export type Sex = 'female' | 'male';
export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'very'
  | 'extra';
export type Objective = 'lose' | 'maintain' | 'gain';

/** Everything the onboarding collects, filled in step by step. */
export type OnboardingData = {
  email: string;
  password: string;
  sex?: Sex;
  /** YYYY-MM-DD */
  dateOfBirth?: string;
  heightCm?: number;
  weightKg?: number;
  activityLevel?: ActivityLevel;
  objective?: Objective;
};

/** The profile that is saved when onboarding is finished. */
export type ProfileDraft = {
  sex: Sex;
  dateOfBirth: string;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  objective: Objective;
  targetKcal: number;
};

/** Profile inputs needed for the target (step 6), once steps 2-5 are done. */
export type ProfileInputs = Omit<ProfileDraft, 'targetKcal'>;

export function profileInputsOf(data: OnboardingData): ProfileInputs | null {
  const { sex, dateOfBirth, heightCm, weightKg, activityLevel, objective } =
    data;
  if (
    !sex ||
    !dateOfBirth ||
    heightCm === undefined ||
    weightKg === undefined ||
    !activityLevel ||
    !objective
  ) {
    return null;
  }
  return { sex, dateOfBirth, heightCm, weightKg, activityLevel, objective };
}
