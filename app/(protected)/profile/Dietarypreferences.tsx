import { DietaryPreferences, DietType, WaterIntake } from "@/components/types/all_types";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import TagInput from "@/components/ui/TagInput";
import { useAuth } from "@/context/authContent";
import { useOnboardingStore } from "@/store/onboarding";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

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
  const { user } = useAuth();
  const {
    dietaryPreferences,
    updateDietaryPreferences,
  } = useOnboardingStore();

  const [form, setForm] = useState<DietaryPreferences>({
    diet_type: dietaryPreferences.diet_type || null,
    food_restrictions: dietaryPreferences.food_restrictions || [],
    food_allergies: dietaryPreferences.food_allergies || [],
    water_intake: dietaryPreferences.water_intake || null,
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof DietaryPreferences, string>>
  >({});
  const [loading, setLoading] = useState(false);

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

  async function handleNext() {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      // Update Zustand store with dietary preferences
      updateDietaryPreferences("diet_type", form.diet_type);
      updateDietaryPreferences("food_restrictions", form.food_restrictions);
      updateDietaryPreferences("food_allergies", form.food_allergies);
      updateDietaryPreferences("water_intake", form.water_intake);

      console.log("✅ Dietary preferences saved to store");
      router.push("/(protected)/profile/Healthconditions");
    } catch (error: any) {
      console.error("Error saving dietary preferences:", error);
      Alert.alert("Error", error.message || "Failed to save dietary preferences. Please try again.");
    } finally {
      setLoading(false);
    }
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
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">Continue →</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
