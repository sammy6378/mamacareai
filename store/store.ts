import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  DietaryPreferencesInput,
  HealthConditionsInput,
  PregnancyJourneyInput,
  UserProfileInput,
} from "../lib/validations";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ── Types ─────────────────────────────────────────────────────────

export type OnboardingStep = 1 | 2 | 3 | 4;

interface OnboardingState {
  // current step so we can resume on refresh
  currentStep: OnboardingStep;

  // one field per screen — all partial until the user completes that step
  profile: Partial<UserProfileInput>;
  pregnancyJourney: Partial<PregnancyJourneyInput>;
  dietaryPreferences: Partial<DietaryPreferencesInput>;
  healthConditions: Partial<HealthConditionsInput>;

  // true once the final submit succeeds
  isComplete: boolean;
}

interface OnboardingActions {
  setStep: (step: OnboardingStep) => void;
  goNext: () => void;
  goBack: () => void;

  // each screen calls its own setter
  setProfile: (data: Partial<UserProfileInput>) => void;
  setPregnancyJourney: (data: Partial<PregnancyJourneyInput>) => void;
  setDietaryPreferences: (data: Partial<DietaryPreferencesInput>) => void;
  setHealthConditions: (data: Partial<HealthConditionsInput>) => void;

  // call after successful DB write
  markComplete: () => void;

  // call on logout or if user restarts
  reset: () => void;
}

// ── Initial state ─────────────────────────────────────────────────

const initialState: OnboardingState = {
  currentStep: 1,
  profile: {},
  pregnancyJourney: {},
  dietaryPreferences: {},
  healthConditions: {},
  isComplete: false,
};

// ── Store ─────────────────────────────────────────────────────────

export const useOnboardingStore = create<OnboardingState & OnboardingActions>()(
  persist(
    (set) => ({
      ...initialState,

      setStep: (step) => set({ currentStep: step }),

      goNext: () =>
        set((s) => ({
          currentStep: Math.min(s.currentStep + 1, 4) as OnboardingStep,
        })),

      goBack: () =>
        set((s) => ({
          currentStep: Math.max(s.currentStep - 1, 1) as OnboardingStep,
        })),

      // merges so re-visiting a screen doesn't wipe previous field values
      setProfile: (data) =>
        set((s) => ({ profile: { ...s.profile, ...data } })),

      setPregnancyJourney: (data) =>
        set((s) => ({ pregnancyJourney: { ...s.pregnancyJourney, ...data } })),

      setDietaryPreferences: (data) =>
        set((s) => ({
          dietaryPreferences: { ...s.dietaryPreferences, ...data },
        })),

      setHealthConditions: (data) =>
        set((s) => ({ healthConditions: { ...s.healthConditions, ...data } })),

      markComplete: () => set({ isComplete: true }),

      reset: () => set(initialState),
    }),
    {
      name: "onboarding",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// ── Selectors ─────────────────────────────────────────────────────
// Use these in screens to avoid re-renders from unrelated state changes

export const useCurrentStep = () => useOnboardingStore((s) => s.currentStep);
export const useIsOnboardingComplete = () =>
  useOnboardingStore((s) => s.isComplete);
export const useProfileDraft = () => useOnboardingStore((s) => s.profile);
export const usePregnancyDraft = () =>
  useOnboardingStore((s) => s.pregnancyJourney);
export const useDietaryDraft = () =>
  useOnboardingStore((s) => s.dietaryPreferences);
export const useHealthDraft = () =>
  useOnboardingStore((s) => s.healthConditions);
