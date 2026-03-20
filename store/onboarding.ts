import type {
  DietaryPreferences,
  HealthBackground,
  HealthConditions,
  PregnancyJourney,
  UserProfile,
} from "@/components/types/all_types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";


const asyncStorageAdapter: PersistStorage<OnboardingState> = {
  getItem: async (name) => {
    try {
      const item = await AsyncStorage.getItem(name);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Failed to read from storage: ${name}`, error);
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      await AsyncStorage.setItem(name, JSON.stringify(value));
    } catch (error) {
      console.error(`Failed to write to storage: ${name}`, error);
    }
  },
    removeItem: async (name) => {
    try {
      await AsyncStorage.removeItem(name);
    } catch (error) {
      console.error(`Failed to remove from storage: ${name}`, error);
    }
  },
};





interface OnboardingState {
  // User ID from signup
  userId: string | null;
  setUserId: (id: string | null) => void;

  // Step 1: Profile
  profile: Partial<UserProfile>;
  setProfile: (profile: Partial<UserProfile>) => void;
  updateProfile: <K extends keyof UserProfile>(
    key: K,
    value: UserProfile[K],
  ) => void;

  // Step 2: Pregnancy Journey
  pregnancyJourney: Partial<PregnancyJourney>;
  setPregnancyJourney: (journey: Partial<PregnancyJourney>) => void;
  updatePregnancyJourney: <K extends keyof PregnancyJourney>(
    key: K,
    value: PregnancyJourney[K],
  ) => void;

  // Step 3: Dietary Preferences
  dietaryPreferences: Partial<DietaryPreferences>;
  setDietaryPreferences: (preferences: Partial<DietaryPreferences>) => void;
  updateDietaryPreferences: <K extends keyof DietaryPreferences>(
    key: K,
    value: DietaryPreferences[K],
  ) => void;

  // Step 4: Health Conditions
  healthConditions: Partial<HealthConditions>;
  setHealthConditions: (conditions: Partial<HealthConditions>) => void;
  updateHealthConditions: <K extends keyof HealthConditions>(
    key: K,
    value: HealthConditions[K],
  ) => void;

  // Utilities
  /** Get the complete health background */
  getHealthBackground: () => HealthBackground | null;

  /** Reset all onboarding data */
  reset: () => void;
}

const initialProfile: Partial<UserProfile> = {
  email: "",
  full_name: "",
  age: null,
  phone: "",
  location: "",
  gender: "female",
  phone_verified: false,
  email_verified: false,
};

const initialPregnancyJourney: Partial<PregnancyJourney> = {
  total_pregnancies: null,
  pregnancy_stage: null,
  trimester: null,
  due_date: null,
  first_pregnancy: false,
  current_week_of_pregnancy: null,
};

const initialDietaryPreferences: Partial<DietaryPreferences> = {
  diet_type: null,
  food_restrictions: [],
  food_allergies: [],
  water_intake: null,
};

const initialHealthConditions: Partial<HealthConditions> = {
  preexisting_conditions: [],
  allergies: [],
  blood_group: null,
  previous_pregnancy_conditions: [],
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      // User ID
      userId: null,
      setUserId: (id) => set({ userId: id }),

      // Profile
      profile: initialProfile,
      setProfile: (profile) => set({ profile }),
      updateProfile: (key, value) =>
        set((state) => ({
          profile: { ...state.profile, [key]: value },
        }
      )),

      // Pregnancy Journey
      pregnancyJourney: initialPregnancyJourney,
      setPregnancyJourney: (journey) => set({ pregnancyJourney: journey }),
      updatePregnancyJourney: (key, value) =>
        set((state) => ({
          pregnancyJourney: { ...state.pregnancyJourney, [key]: value },
        })),

      // Dietary Preferences
      dietaryPreferences: initialDietaryPreferences,
      setDietaryPreferences: (preferences) =>
        set({ dietaryPreferences: preferences }),
      updateDietaryPreferences: (key, value) =>
        set((state) => ({
          dietaryPreferences: { ...state.dietaryPreferences, [key]: value },
        })),

      // Health Conditions
      healthConditions: initialHealthConditions,
      setHealthConditions: (conditions) =>
        set({ healthConditions: conditions }),
      updateHealthConditions: (key, value) =>
        set((state) => ({
          healthConditions: { ...state.healthConditions, [key]: value },
        })),

      // Utilities
      getHealthBackground: () => {
        const state = get();
        const { profile, pregnancyJourney, dietaryPreferences, healthConditions } = state;

        // Ensure all required fields are present
        if (
          !profile.email ||
          !profile.full_name ||
          !pregnancyJourney.pregnancy_stage ||
          !dietaryPreferences.diet_type ||
          !healthConditions.blood_group
        ) {
          return null;
        }

        return {
          profile: profile as UserProfile,
          pregnancy_journey: pregnancyJourney as PregnancyJourney,
          dietary_preferences: dietaryPreferences as DietaryPreferences,
          health_conditions: healthConditions as HealthConditions,
        };
      },

      reset: () =>
        set({
          userId: null,
          profile: initialProfile,
          pregnancyJourney: initialPregnancyJourney,
          dietaryPreferences: initialDietaryPreferences,
          healthConditions: initialHealthConditions,
        }),
    }),
    {
      name: "onboarding-storage",
      storage: asyncStorageAdapter,
    },
  ),
);
