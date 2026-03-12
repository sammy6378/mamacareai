import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import SelectOption from "@/components/ui/Selectoption";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import { DietaryPreferences, DietType, WaterIntake } from "@/components/types/all_types";
import TagInput from "@/components/ui/TagInput";

// ── Constants ─────────────────────────────────────────────────────────────────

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

export default function DietaryPreferencesSetup() {
  const [form, setForm] = useState<DietaryPreferences>({
    diet_type: null,
    food_restrictions: [],
    food_allergies: [],
    water_intake: null,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof DietaryPreferences, string>>
  >({});

  function set<K extends keyof DietaryPreferences>(
    key: K,
    value: DietaryPreferences[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function toggleArrayItem(
    key: "food_restrictions" | "food_allergies",
    item: string,
  ) {
    const arr = form[key];
    set(
      key,
      arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item],
    );
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.diet_type) e.diet_type = "Please select a diet type.";
    if (!form.water_intake)
      e.water_intake = "Please select your daily water intake.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    // if (validate()) {
    //   // TODO: persist to onboarding state / context
    // }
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

          {/* Diet type */}
          <SelectOption
            label="Diet Type"
            options={DIET_OPTIONS}
            selected={form.diet_type}
            onSelect={(v) => set("diet_type", v as DietType)}
            error={errors.diet_type}
          />

          {/* Water intake */}
          <SelectOption
            label="Daily Water Intake"
            options={WATER_OPTIONS}
            selected={form.water_intake}
            onSelect={(v) => set("water_intake", v as WaterIntake)}
            error={errors.water_intake}
          />

          {/* Food restrictions */}
          <TagInput
            label="Food Restrictions"
            tags={form.food_restrictions}
            suggestions={COMMON_RESTRICTIONS}
            onAdd={(t) =>
              set("food_restrictions", [...form.food_restrictions, t])
            }
            onRemove={(t) =>
              set(
                "food_restrictions",
                form.food_restrictions.filter((i) => i !== t),
              )
            }
            placeholder="Add a restriction..."
          />

          {/* Food allergies */}
          <TagInput
            label="Food Allergies"
            tags={form.food_allergies}
            suggestions={COMMON_ALLERGIES}
            onAdd={(t) => set("food_allergies", [...form.food_allergies, t])}
            onRemove={(t) =>
              set(
                "food_allergies",
                form.food_allergies.filter((i) => i !== t),
              )
            }
            placeholder="Add an allergy..."
          />

          {/* Next */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2"
            activeOpacity={0.85}
            onPress={handleNext}
          >
            <Text className="text-white text-lg font-semibold">Continue →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
