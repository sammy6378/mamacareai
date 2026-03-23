// app/(protected)/profile/DietaryPreferences.tsx

import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import TagInput from "@/components/ui/TagInput";
import { DietaryPreferencesSchema } from "@/lib/validations";
import { useDietaryDraft, useOnboardingStore } from "@/store/store";

// ── Constants ─────────────────────────────────────────────────────

const DIET_OPTIONS = [
  { label: "Omnivore", value: "omnivore" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Vegan", value: "vegan" },
  { label: "Pescatarian", value: "pescatarian" },
  { label: "Keto", value: "keto" },
  { label: "Halal", value: "halal" },
  { label: "Kosher", value: "kosher" },
  { label: "Gluten-Free", value: "gluten_free" },
  { label: "Other", value: "other" },
];

const WATER_OPTIONS = [
  { label: "< 1L", value: "less_than_1L" },
  { label: "1 – 2L", value: "1_to_2L" },
  { label: "2 – 3L", value: "2_to_3L" },
  { label: "> 3L", value: "more_than_3L" },
];

const COMMON_RESTRICTIONS = [
  "Gluten",
  "Lactose",
  "Soy",
  "Eggs",
  "Pork",
  "Alcohol",
  "Caffeine",
  "Sugar",
];

const COMMON_ALLERGIES = [
  "Peanuts",
  "Tree Nuts",
  "Shellfish",
  "Fish",
  "Milk",
  "Wheat",
  "Sesame",
  "Mustard",
];

// ── Screen ────────────────────────────────────────────────────────

export default function DietaryPreferencesScreen() {
  const draft = useDietaryDraft(); // persisted draft
  const { setDietaryPreferences, goNext, goBack } = useOnboardingStore();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(DietaryPreferencesSchema),
    defaultValues: {
      diet_type: draft.diet_type ?? null,
      food_restrictions: draft.food_restrictions ?? [],
      food_allergies: draft.food_allergies ?? [],
      water_intake: draft.water_intake ?? null,
    },
  });

  async function onSubmit(data: any) {
    setDietaryPreferences(data); // save to store + localStorage
    goNext(); // step 3 → 4
    router.push("/(protected)/profile/Healthconditions");
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-14">
          <OnboardingHeader
            step={3}
            title="Your Dietary Preferences"
            subtitle="We'll personalise your nutrition tips and meal suggestions."
          />

          {/* ── Diet Type ─────────────────────────────────────── */}
          <Controller
            control={control}
            name="diet_type"
            render={({ field: { value, onChange } }) => (
              <SelectOption
                label="Diet Type"
                options={DIET_OPTIONS}
                selected={value ?? null}
                onSelect={onChange}
                error={errors.diet_type?.message}
              />
            )}
          />

          {/* ── Water Intake ──────────────────────────────────── */}
          <Controller
            control={control}
            name="water_intake"
            render={({ field: { value, onChange } }) => (
              <SelectOption
                label="Daily Water Intake"
                options={WATER_OPTIONS}
                selected={value ?? null}
                onSelect={onChange}
                error={errors.water_intake?.message}
              />
            )}
          />

          {/* ── Food Restrictions ─────────────────────────────── */}
          <Controller
            control={control}
            name="food_restrictions"
            render={({ field: { value, onChange } }) => (
              <TagInput
                label="Food Restrictions"
                tags={value ?? []}
                suggestions={COMMON_RESTRICTIONS}
                onAdd={(tag) => onChange([...(value ?? []), tag])}
                onRemove={(tag) =>
                  onChange((value ?? []).filter((t) => t !== tag))
                }
                placeholder="Add a restriction..."
              />
            )}
          />

          {/* ── Food Allergies ────────────────────────────────── */}
          <Controller
            control={control}
            name="food_allergies"
            render={({ field: { value, onChange } }) => (
              <TagInput
                label="Food Allergies"
                tags={value ?? []}
                suggestions={COMMON_ALLERGIES}
                onAdd={(tag) => onChange([...(value ?? []), tag])}
                onRemove={(tag) =>
                  onChange((value ?? []).filter((t) => t !== tag))
                }
                placeholder="Add an allergy..."
              />
            )}
          />

          {/* ── Back / Continue ───────────────────────────────── */}
          <View className="flex-row gap-3 mt-2">
            <TouchableOpacity
              className="flex-1 border border-[#6B8F71] py-4 rounded-xl items-center"
              activeOpacity={0.85}
              onPress={() => {
                goBack();
                router.back();
              }}
              disabled={isSubmitting}
            >
              <Text className="text-[#6B8F71] text-lg font-semibold">
                ← Back
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-2 flex-1 bg-[#6B8F71] py-4 rounded-xl items-center"
              activeOpacity={0.85}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-lg font-semibold">
                  Continue →
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
