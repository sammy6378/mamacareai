import { ProfileRow } from "@/components/types/all_types";
import { supabase } from "@/config/superbase";
import type {
  DietaryPreferencesInput,
  HealthConditionsInput,
  PregnancyJourneyInput,
  UserProfileInput
} from "@/lib/validations";

// ══════════════════════════════════════════════════════════════════
// RETURN TYPE
// Every function returns { data, error } — no throwing, caller decides
// ══════════════════════════════════════════════════════════════════

type ServiceResult<T> = Promise<{ data: T | null; error: string | null }>;

function handleError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred";
}

// ══════════════════════════════════════════════════════════════════
// GET PROFILE
// Called on app boot to hydrate the store
// ══════════════════════════════════════════════════════════════════

export async function getProfile(userId: string): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// STEP 1 — Update core profile
// ══════════════════════════════════════════════════════════════════

export async function updateProfile(
  userId: string,
  input: UserProfileInput,
): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        age: input.age,
        phone: input.phone,
        location: input.location,
        gender: input.gender,
        onboarding_step: 2, // advance step tracker
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// STEP 2 — Update pregnancy journey
// ══════════════════════════════════════════════════════════════════

export async function updatePregnancyJourney(
  userId: string,
  input: PregnancyJourneyInput,
): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        total_pregnancies: input.total_pregnancies,
        pregnancy_stage: input.pregnancy_stage,
        trimester: input.trimester,
        due_date: input.due_date,
        first_pregnancy: input.first_pregnancy,
        current_week_of_pregnancy: input.current_week_of_pregnancy,
        onboarding_step: 3,
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// STEP 3 — Update dietary preferences
// ══════════════════════════════════════════════════════════════════

export async function updateDietaryPreferences(
  userId: string,
  input: DietaryPreferencesInput,
): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        diet_type: input.diet_type,
        food_restrictions: input.food_restrictions,
        food_allergies: input.food_allergies,
        water_intake: input.water_intake,
        onboarding_step: 4,
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// STEP 4 — Update health conditions + mark onboarding complete
// ══════════════════════════════════════════════════════════════════

export async function updateHealthConditions(
  userId: string,
  input: HealthConditionsInput,
): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        preexisting_conditions: input.preexisting_conditions,
        allergies: input.allergies,
        blood_group: input.blood_group,
        previous_pregnancy_conditions: input.previous_pregnancy_conditions,
        onboarding_step: 4,
        onboarding_completed: true, // ← final step, flip the flag
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// PHONE VERIFICATION — update phone_verified flag
// Call this after your OTP flow confirms the number
// ══════════════════════════════════════════════════════════════════

export async function markPhoneVerified(
  userId: string,
): ServiceResult<ProfileRow> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({ phone_verified: true })
      .eq("id", userId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data, error: null };
  } catch (err) {
    return { data: null, error: handleError(err) };
  }
}

// ══════════════════════════════════════════════════════════════════
// REAL-TIME SUBSCRIPTION — listen for profile changes
// Returns cleanup function to unsubscribe
// ══════════════════════════════════════════════════════════════════

export function subscribeToProfile(
  userId: string,
  onUpdate: (profile: ProfileRow) => void,
  onError?: (error: string) => void,
): () => void {
  const subscription = supabase
    .from("profiles")
    .on(
      "postgres_changes",
      {
        event: "*", // Listen for INSERT, UPDATE, DELETE
        schema: "public",
        table: "profiles",
        filter: `id=eq.${userId}`,
      },
      (payload) => {
        // On any change, pass new profile to callback
        if (payload.new) {
          onUpdate(payload.new as ProfileRow);
        }
      },
    )
    .subscribe((status, err) => {
      if (err && onError) {
        onError(handleError(err));
      }
    });

  // Return cleanup function
  return () => {
    supabase.removeAllChannels();
  };
}
