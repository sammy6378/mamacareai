import { useRouter } from "expo-router";
import { useOnboardingStore } from "@/store/store";
import {
  updateProfile,
  updatePregnancyJourney,
  updateDietaryPreferences,
  updateHealthConditions,
} from "@/services/profileService";
import type {
  UserProfileInput,
  PregnancyJourneyInput,
  DietaryPreferencesInput,
  HealthConditionsInput,
} from "@/lib/validations";
import { useCallback, useState } from "react";
import { supabase } from "@/config/superbase";

// ── Hook ──────────────────────────────────────────────────────────

export function useOnboarding() {
  const router = useRouter();
  const store = useOnboardingStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // gets current user id once — call at top of each screen
  const getUserId = useCallback(async (): Promise<string | null> => {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  }, []);

  // ── Step 1 ──────────────────────────────────────────────────────
  const submitProfile = useCallback(
    async (input: UserProfileInput) => {
      setIsLoading(true);
      setError(null);

      const userId = await getUserId();
      if (!userId) {
        setError("Session expired. Please log in again.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await updateProfile(userId, input);

      if (error || !data) {
        setError(error ?? "Failed to save profile");
        setIsLoading(false);
        return;
      }

      store.setProfile(input); // persist draft
      store.goNext(); // step 1 → 2
      router.push("/(protected)/profile/pregnancyJourney");
      setIsLoading(false);
    },
    [getUserId, store, router],
  );

  // ── Step 2 ──────────────────────────────────────────────────────
  const submitPregnancyJourney = useCallback(
    async (input: PregnancyJourneyInput) => {
      setIsLoading(true);
      setError(null);

      const userId = await getUserId();
      if (!userId) {
        setError("Session expired. Please log in again.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await updatePregnancyJourney(userId, input);

      if (error || !data) {
        setError(error ?? "Failed to save pregnancy journey");
        setIsLoading(false);
        return;
      }

      store.setPregnancyJourney(input);
      store.goNext(); // step 2 → 3
      router.push("/(protected)/profile/Dietarypreferences");
      setIsLoading(false);
    },
    [getUserId, store, router],
  );

  // ── Step 3 ──────────────────────────────────────────────────────
  const submitDietaryPreferences = useCallback(
    async (input: DietaryPreferencesInput) => {
      setIsLoading(true);
      setError(null);

      const userId = await getUserId();
      if (!userId) {
        setError("Session expired. Please log in again.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await updateDietaryPreferences(userId, input);

      if (error || !data) {
        setError(error ?? "Failed to save dietary preferences");
        setIsLoading(false);
        return;
      }

      store.setDietaryPreferences(input);
      store.goNext(); // step 3 → 4
      router.push("/(protected)/profile/Healthconditions");
      setIsLoading(false);
    },
    [getUserId, store, router],
  );

  // ── Step 4 (final) ───────────────────────────────────────────────
  const submitHealthConditions = useCallback(
    async (input: HealthConditionsInput) => {
      setIsLoading(true);
      setError(null);

      const userId = await getUserId();
      if (!userId) {
        setError("Session expired. Please log in again.");
        setIsLoading(false);
        return;
      }

      const { data, error } = await updateHealthConditions(userId, input);

      if (error || !data) {
        setError(error ?? "Failed to save health conditions");
        setIsLoading(false);
        return;
      }

      store.setHealthConditions(input);
      store.markComplete(); // flip isComplete + clears persist on next reset
      store.reset(); // clear drafts — no stale data for future sessions
      router.replace("/home"); // replace so back button can't return to onboarding
      setIsLoading(false);
    },
    [getUserId, store, router],
  );

  return {
    isLoading,
    error,
    currentStep: store.currentStep,
    goBack: store.goBack,
    submitProfile,
    submitPregnancyJourney,
    submitDietaryPreferences,
    submitHealthConditions,
  };
}
