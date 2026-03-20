// ── Enums / Union Types ───────────────────────────────────────────────────────

export type Gender = "female" | "male" | "non_binary" | "prefer_not_to_say";

export type PregnancyStage =
  | "trying_to_conceive"
  | "pregnant"
  | "postpartum"
  | "not_pregnant";

export type Trimester = "first" | "second" | "third";

export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-"
  | "unknown";

export type DietType =
  | "omnivore"
  | "vegetarian"
  | "vegan"
  | "pescatarian"
  | "keto"
  | "halal"
  | "kosher"
  | "gluten_free"
  | "other";

export type WaterIntake =
  | "less_than_1L"
  | "1_to_2L"
  | "2_to_3L"
  | "more_than_3L";

export type Symptoms =
  | "Nausea"
  | "Vomiting"
  | "Fatigue"
  | "Headache"
  | "Dizziness"
  | "Back pain"
  | "Leg cramps"
  | "Heartburn"
  | "Constipation"
  | "Swelling"
  | "Blurred vision"
  | "Frequent urination";

// ── Step 1 — Profile ──────────────────────────────────────────────────────────

/**
 * Core user profile.
 * `email` and `full_name` are carried over from signup and stored in `profiles`.
 */
export interface UserProfile {
  /** From auth / signup — read-only here */
  email: string;
  /** From auth / signup — read-only here */
  full_name: string;

  /** Age in years */
  age: number | null;

  /** E.164 format recommended e.g. +254712345678 */
  phone: string;

  /** City, country or coordinates string */
  location: string;

  /** Defaults to "female" */
  gender: Gender;

  phone_verified: boolean;
  email_verified: boolean;
}

// ── Step 2 — Pregnancy Journey ────────────────────────────────────────────────

export interface PregnancyJourney {
  /** How many pregnancies including the current one */
  total_pregnancies: number | null;

  pregnancy_stage: PregnancyStage | null;

  /** Only relevant when pregnancy_stage === "pregnant" */
  trimester: Trimester | null;

  /** ISO date string e.g. "2025-09-14" */
  due_date: string | null;

  /** true if this is the user's first pregnancy */
  first_pregnancy: boolean;

  /** 1–42 */
  current_week_of_pregnancy: number | null;
}

// ── Step 3 — Dietary Preferences ─────────────────────────────────────────────

export interface DietaryPreferences {
  diet_type: DietType | null;

  /** Free-text or pre-defined list e.g. ["gluten", "lactose"] */
  food_restrictions: string[];

  /** e.g. ["peanuts", "shellfish"] */
  food_allergies: string[];

  water_intake: WaterIntake | null;
}

// ── Step 4 — Health Conditions ────────────────────────────────────────────────

export interface HealthConditions {
  /** e.g. ["gestational diabetes", "hypertension"] */
  preexisting_conditions: string[];

  /** Non-food allergies e.g. ["penicillin", "latex"] */
  allergies: string[];

  blood_group: BloodGroup | null;

  /** e.g. ["preeclampsia", "miscarriage"] */
  previous_pregnancy_conditions: string[];
}

// ── Aggregated Health Background ─────────────────────────────────────────────

/**
 * Full health background object — combines all 4 steps.
 * Useful for submitting the completed onboarding in one call.
 */
export interface HealthBackground {
  profile: UserProfile;
  pregnancy_journey: PregnancyJourney;
  dietary_preferences: DietaryPreferences;
  health_conditions: HealthConditions;
}

// ── Supabase `profiles` row shape ─────────────────────────────────────────────

/**
 * Maps to the `profiles` table in Supabase.
 * Flatten HealthBackground fields as needed for your schema.
 */
export interface ProfileRow {
  id: string; // uuid — matches auth.users.id
  created_at: string; // timestamptz
  updated_at: string; // timestamptz

  // ── From signup ──
  email: string;
  full_name: string;

  // ── Step 1 ──
  age: number | null;
  phone: string | null;
  location: string | null;
  gender: Gender;
  phone_verified: boolean;
  email_verified: boolean;

  // ── Step 2 ──
  total_pregnancies: number | null;
  pregnancy_stage: PregnancyStage | null;
  trimester: Trimester | null;
  due_date: string | null;
  first_pregnancy: boolean | null;
  current_week_of_pregnancy: number | null;

  // ── Step 3 ──
  diet_type: DietType | null;
  food_restrictions: string[];
  food_allergies: string[];
  water_intake: WaterIntake | null;

  // ── Step 4 ──
  preexisting_conditions: string[];
  allergies: string[];
  blood_group: BloodGroup | null;
  previous_pregnancy_conditions: string[];
}

// ── Onboarding step helper ────────────────────────────────────────────────────

export type OnboardingStep = 1 | 2 | 3 | 4;

export interface OnboardingState {
  current_step: OnboardingStep;
  profile: Partial<UserProfile>;
  pregnancy_journey: Partial<PregnancyJourney>;
  dietary_preferences: Partial<DietaryPreferences>;
  health_conditions: Partial<HealthConditions>;
}

// symptom logs
export interface SymptomLog {
  id: string; // uuid
  user_id: string; // uuid — matches auth.users.id
  created_at: string; // timestamptz
  updated_at: string; // timestamptz

  /** ISO date string e.g. "2025-09-14" */
  date: string;

  /** Free-text or pre-defined list e.g. ["nausea", "fatigue"] */
  symptoms: Symptoms[];
  pregnancy_week: number | null;
  severity: "mild" | "moderate" | "severe" | null;
  duration: string | null; // e.g. "2 hours", "all day"
  
  notes: string | null;
  pain_level: number | null; // 1–10
  pain_location: string | null; // e.g. "lower back", "abdomen"

  mood: "happy" | "sad" | "anxious" | "irritable" | "neutral" | null;
  sleep_hours: number | null;
  water_intake: WaterIntake | null;
}

// daily tips
export type DailyTipCategory =
  | "nutrition"
  | "exercise"
  | "mental_health"
  | "general"
  | null;

export interface DailyTip {
  id: string; // uuid
  title: string;
  description: string;
  image: string | null;
  category: DailyTipCategory;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}
