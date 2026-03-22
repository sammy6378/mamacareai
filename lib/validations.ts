import { z } from "zod";

// ══════════════════════════════════════════════════════════════════
// ENUM SCHEMAS
// ══════════════════════════════════════════════════════════════════

export const GenderSchema = z.enum([
  "female",
  "male",
  "non_binary",
  "prefer_not_to_say",
]);

export const PregnancyStageSchema = z.enum([
  "trying_to_conceive",
  "pregnant",
  "postpartum",
  "not_pregnant",
]);

export const TrimesterSchema = z.enum(["first", "second", "third"]);

export const BloodGroupSchema = z.enum([
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "unknown",
]);

export const DietTypeSchema = z.enum([
  "omnivore",
  "vegetarian",
  "vegan",
  "pescatarian",
  "keto",
  "halal",
  "kosher",
  "gluten_free",
  "other",
]);

export const WaterIntakeSchema = z.enum([
  "less_than_1L",
  "1_to_2L",
  "2_to_3L",
  "more_than_3L",
]);

export const SymptomsSchema = z.enum([
  "Nausea",
  "Vomiting",
  "Fatigue",
  "Headache",
  "Dizziness",
  "Back pain",
  "Leg cramps",
  "Heartburn",
  "Constipation",
  "Swelling",
  "Blurred vision",
  "Frequent urination",
]);

export const SeveritySchema = z.enum(["mild", "moderate", "severe"]);

export const MoodSchema = z.enum([
  "happy",
  "sad",
  "anxious",
  "irritable",
  "neutral",
]);

// ══════════════════════════════════════════════════════════════════
// STEP 1 — USER PROFILE
// ══════════════════════════════════════════════════════════════════

export const UserProfileSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .email("Invalid email address"),

  full_name: z
    .string({ error: "Full name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be under 100 characters"),

  age: z
    .number({ error: "Age is required" })
    .int("Age must be a whole number")
    .min(10, "Age must be at least 10")
    .max(80, "Age must be under 80"),

  phone: z
    .string({ error: "Phone number is required" })
    .regex(
      /^\+[1-9]\d{6,14}$/,
      "Phone must be in E.164 format e.g. +254712345678",
    ),

  location: z
    .string({ error: "Location is required" })
    .min(2, "Please enter a valid location"),

  gender: GenderSchema,
});

// ══════════════════════════════════════════════════════════════════
// STEP 2 — PREGNANCY JOURNEY
// Uses .superRefine for cross-field rules that mirror DB constraints
// ══════════════════════════════════════════════════════════════════

export const PregnancyJourneySchema = z
  .object({
    pregnancy_stage: PregnancyStageSchema.nullable().default(null),

    total_pregnancies: z
      .number()
      .int()
      .min(0, "Cannot be negative")
      .nullable()
      .default(null),

    first_pregnancy: z.boolean().default(false),

    trimester: TrimesterSchema.nullable().default(null),

    due_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Due date must be YYYY-MM-DD")
      .refine((val) => {
        const date = new Date(val);
        return !isNaN(date.getTime());
      }, "Due date must be a valid date")
      .refine((val) => {
        // due date must be in the future (or within 6 weeks postpartum)
        const date = new Date(val);
        const sixWeeksAgo = new Date();
        sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42);
        return date >= sixWeeksAgo;
      }, "Due date seems too far in the past")
      .nullable()
      .default(null),

    current_week_of_pregnancy: z
      .number()
      .int()
      .min(1, "Week must be between 1 and 42")
      .max(42, "Week must be between 1 and 42")
      .nullable()
      .default(null),
  })
  .superRefine((data, ctx) => {
    const { pregnancy_stage, trimester, due_date, current_week_of_pregnancy } =
      data;

    // trimester only allowed when pregnant
    if (trimester !== null && pregnancy_stage !== "pregnant") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["trimester"],
        message: "Trimester is only applicable when pregnant",
      });
    }

    // due_date & week only when pregnant or postpartum
    if (
      due_date !== null &&
      !["pregnant", "postpartum"].includes(pregnancy_stage ?? "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["due_date"],
        message: "Due date is only applicable when pregnant or postpartum",
      });
    }

    if (
      current_week_of_pregnancy !== null &&
      !["pregnant", "postpartum"].includes(pregnancy_stage ?? "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["current_week_of_pregnancy"],
        message:
          "Pregnancy week is only applicable when pregnant or postpartum",
      });
    }

    // if pregnant, trimester + week should be provided
    if (pregnancy_stage === "pregnant") {
      if (trimester === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["trimester"],
          message: "Please select your trimester",
        });
      }
      if (current_week_of_pregnancy === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["current_week_of_pregnancy"],
          message: "Please enter your current pregnancy week",
        });
      }
    }
  });

// ══════════════════════════════════════════════════════════════════
// STEP 3 — DIETARY PREFERENCES
// ══════════════════════════════════════════════════════════════════

// Reusable: validates a list of non-empty trimmed strings
const stringListSchema = z.array(z.string().min(1).max(100).trim()).default([]);

export const DietaryPreferencesSchema = z.object({
  diet_type: DietTypeSchema.nullable().default(null),

  food_restrictions: stringListSchema,

  food_allergies: stringListSchema,

  water_intake: WaterIntakeSchema.nullable().default(null),
});

// ══════════════════════════════════════════════════════════════════
// STEP 4 — HEALTH CONDITIONS
// ══════════════════════════════════════════════════════════════════

export const HealthConditionsSchema = z.object({
  preexisting_conditions: stringListSchema,

  // non-food allergies — different from food_allergies in step 3
  allergies: stringListSchema,

  blood_group: BloodGroupSchema.nullable().default(null),

  previous_pregnancy_conditions: stringListSchema,
});

// ══════════════════════════════════════════════════════════════════
// AGGREGATED — FULL HEALTH BACKGROUND (all 4 steps)
// ══════════════════════════════════════════════════════════════════

export const HealthBackgroundSchema = z.object({
  profile: UserProfileSchema,
  pregnancy_journey: PregnancyJourneySchema,
  dietary_preferences: DietaryPreferencesSchema,
  health_conditions: HealthConditionsSchema,
});

// ══════════════════════════════════════════════════════════════════
// ONBOARDING — partial schemas per step (for incremental validation)
// Use these in your step components — only validate the current step
// ══════════════════════════════════════════════════════════════════

export const onboardingStepSchemas = {
  1: UserProfileSchema,
  2: PregnancyJourneySchema,
  3: DietaryPreferencesSchema,
  4: HealthConditionsSchema,
} as const;

export type OnboardingStepKey = keyof typeof onboardingStepSchemas;

// ══════════════════════════════════════════════════════════════════
// SYMPTOM LOG
// ══════════════════════════════════════════════════════════════════

export const SymptomLogSchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
      .refine((val) => !isNaN(new Date(val).getTime()), "Invalid date")
      .refine(
        (val) => new Date(val) <= new Date(),
        "Date cannot be in the future",
      ),

    symptoms: z
      .array(SymptomsSchema)
      .min(1, "Please select at least one symptom"),

    pregnancy_week: z.number().int().min(1).max(42).nullable().default(null),

    severity: SeveritySchema.nullable().default(null),

    duration: z
      .string()
      .max(100, "Duration description too long")
      .nullable()
      .default(null),

    notes: z
      .string()
      .max(1000, "Notes must be under 1000 characters")
      .nullable()
      .default(null),

    pain_level: z
      .number()
      .int()
      .min(1, "Pain level must be between 1 and 10")
      .max(10, "Pain level must be between 1 and 10")
      .nullable()
      .default(null),

    pain_location: z.string().max(100).nullable().default(null),

    mood: MoodSchema.nullable().default(null),

    sleep_hours: z
      .number()
      .min(0, "Sleep hours cannot be negative")
      .max(24, "Sleep hours cannot exceed 24")
      .nullable()
      .default(null),

    water_intake: WaterIntakeSchema.nullable().default(null),
  })
  .superRefine((data, ctx) => {
    // if pain_level is set, pain_location is recommended (soft warning via refinement)
    if (data.pain_level !== null && !data.pain_location) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pain_location"],
        message: "Please describe where you feel the pain",
      });
    }
  });

// ══════════════════════════════════════════════════════════════════
// INFERRED TYPESCRIPT TYPES
// These replace your manual interfaces — always in sync with schemas
// ══════════════════════════════════════════════════════════════════

export type UserProfileInput = z.infer<typeof UserProfileSchema>;
export type PregnancyJourneyInput = z.infer<typeof PregnancyJourneySchema>;
export type DietaryPreferencesInput = z.infer<typeof DietaryPreferencesSchema>;
export type HealthConditionsInput = z.infer<typeof HealthConditionsSchema>;
export type HealthBackgroundInput = z.infer<typeof HealthBackgroundSchema>;
export type SymptomLogInput = z.infer<typeof SymptomLogSchema>;
