import type { HealthConditionsInput } from "@/lib/validations";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import TagInput from "@/components/ui/TagInput";
import { useAuth } from "@/context/authContext";
import { updateHealthConditions } from "@/services/profileService";
import { useHealthDraft, useOnboardingStore } from "@/store/store";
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

const BLOOD_GROUP_OPTIONS = [
  { label: "A+", value: "A+" },
  { label: "A-", value: "A-" },
  { label: "B+", value: "B+" },
  { label: "B-", value: "B-" },
  { label: "AB+", value: "AB+" },
  { label: "AB-", value: "AB-" },
  { label: "O+", value: "O+" },
  { label: "O-", value: "O-" },
  { label: "Unknown", value: "unknown" },
];

const COMMON_CONDITIONS = [
  "Gestational Diabetes",
  "Hypertension",
  "Anaemia",
  "Thyroid Disorder",
  "PCOS",
  "Asthma",
  "Depression / Anxiety",
];

const COMMON_PREV_CONDITIONS = [
  "Preeclampsia",
  "Miscarriage",
  "Preterm Birth",
  "C-Section",
  "Postpartum Depression",
  "Gestational Diabetes",
  "Stillbirth",
];

const COMMON_ALLERGIES = [
  "Penicillin",
  "Aspirin",
  "Ibuprofen",
  "Sulfa Drugs",
  "Latex",
  "Contrast Dye",
];

export default function HealthConditionsScreen() {
  const { user } = useAuth();
  const draft = useHealthDraft(); // persisted draft
  const { setHealthConditions, goNext } = useOnboardingStore();

  const [form, setForm] = useState<HealthConditionsInput>({
    preexisting_conditions: draft.preexisting_conditions ?? [],
    allergies: draft.allergies ?? [],
    blood_group: draft.blood_group ?? null,
    previous_pregnancy_conditions: draft.previous_pregnancy_conditions ?? [],
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof HealthConditionsInput, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function set<K extends keyof HealthConditionsInput>(
    key: K,
    value: HealthConditionsInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate() {
    const e: typeof errors = {};
    if (!form.blood_group) e.blood_group = "Please select your blood group.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit() {
    if (!validate()) {
      return;
    }

    if (!user?.id) {
      Alert.alert("Error", "User not authenticated. Please sign in again.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Save to store + localStorage
      setHealthConditions(form);

      // Save step 4 to Supabase
      const result = await updateHealthConditions(user.id, form);
      if (result.error) {
        throw new Error(result.error);
      }

      console.log("✅ Health conditions saved to Supabase");

      // Advance store step + navigate
      goNext();
      router.push("/(protected)/(tabs)/home");
    } catch (error: any) {
      console.error("Error saving health conditions:", error);
      Alert.alert(
        "Error",
        error.message ?? "Failed to save health conditions. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── UI ───────────────────────────────────────────────────────────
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
            step={4}
            title="Your Health Background"
            subtitle="Helps us flag important health insights for your pregnancy."
          />

          {/* Blood group */}
          <SelectOption
            label="Blood Group"
            options={BLOOD_GROUP_OPTIONS}
            selected={form.blood_group}
            onSelect={(v) => set("blood_group", v as any)}
            error={errors.blood_group}
          />

          {/* Pre-existing conditions */}
          <TagInput
            label="Pre-existing Conditions"
            hint="Select all that apply or type your own."
            tags={form.preexisting_conditions}
            suggestions={COMMON_CONDITIONS}
            onAdd={(t) =>
              set("preexisting_conditions", [...form.preexisting_conditions, t])
            }
            onRemove={(t) =>
              set(
                "preexisting_conditions",
                form.preexisting_conditions.filter((i) => i !== t),
              )
            }
            placeholder="e.g. Hypothyroidism..."
          />

          {/* Allergies (non-food) */}
          <TagInput
            label="Medication & Other Allergies"
            hint="Non-food allergies e.g. penicillin, latex."
            tags={form.allergies}
            suggestions={COMMON_ALLERGIES}
            onAdd={(t) => set("allergies", [...form.allergies, t])}
            onRemove={(t) =>
              set(
                "allergies",
                form.allergies.filter((i) => i !== t),
              )
            }
            placeholder="e.g. Penicillin..."
          />

          {/* Previous pregnancy conditions */}
          <TagInput
            label="Previous Pregnancy Conditions"
            hint="Leave empty if this is your first pregnancy."
            tags={form.previous_pregnancy_conditions}
            suggestions={COMMON_PREV_CONDITIONS}
            onAdd={(t) =>
              set("previous_pregnancy_conditions", [
                ...form.previous_pregnancy_conditions,
                t,
              ])
            }
            onRemove={(t) =>
              set(
                "previous_pregnancy_conditions",
                form.previous_pregnancy_conditions.filter((i) => i !== t),
              )
            }
            placeholder="e.g. Preeclampsia..."
          />

          {/* Finish */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2"
            activeOpacity={0.85}
            onPress={onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-lg font-semibold">
                Complete Setup ✓
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
