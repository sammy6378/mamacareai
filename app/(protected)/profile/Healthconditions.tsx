import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity
} from "react-native";
import { router } from "expo-router";
import SelectOption from "@/components/ui/Selectoption";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import type { HealthConditions, BloodGroup } from "@/components/types/all_types";
import TagInput from "@/components/ui/TagInput";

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

export default function HealthConditionsSetup() {
  const [form, setForm] = useState<HealthConditions>({
    preexisting_conditions: [],
    allergies: [],
    blood_group: null,
    previous_pregnancy_conditions: [],
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof HealthConditions, string>>
  >({});
  const [done, setDone] = useState(false);

  function set<K extends keyof HealthConditions>(
    key: K,
    value: HealthConditions[K],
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

  function handleFinish() {
    // if (validate()) {
    //   // TODO: submit full onboarding state to Supabase profiles table
    // }
    setDone(true);
  }

  // ── All done! ───────────────────────────────────────────────────────────────
  if (done) {
    return (
      <View className="flex-1 bg-background px-4 pt-14 items-center justify-center">
        {/* Header (no back) */}
        <View className="absolute top-14 left-6 right-6 flex-row justify-center">
          <Text className="text-lg font-semibold text-[#0F172A]">
            MamaCare AI
          </Text>
        </View>

        {/* Celebration badge */}
        <View className="w-28 h-28 rounded-full bg-[#E8EFE9] items-center justify-center mb-8">
          <Text style={{ fontSize: 52 }}>🌿</Text>
        </View>

        <Text className="text-3xl font-bold text-[#0F172A] text-center mb-3">
          You&apos;re All Set!
        </Text>
        <Text className="text-[#475569] text-center text-base leading-6 mb-10">
          Your profile and health background are{"\n"}saved. MamaCare AI is now
          personalised{"\n"}just for you and your little one.
        </Text>

        {/* Progress summary pills */}
        <View className="flex-row flex-wrap justify-center gap-2 mb-10">
          {["Profile ✓", "Pregnancy ✓", "Diet ✓", "Health ✓"].map((label) => (
            <View key={label} className="px-4 py-2 rounded-full bg-[#6B8F71]">
              <Text className="text-white text-xs font-semibold">{label}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          className="bg-[#6B8F71] py-4 rounded-xl items-center w-full"
          activeOpacity={0.85}
          onPress={() => router.replace("/home")} // adjust target
        >
          <Text className="text-white text-lg font-semibold">
            Go to Dashboard →
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Form ────────────────────────────────────────────────────────────────────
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
            onSelect={(v) => set("blood_group", v as BloodGroup)}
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
            onPress={handleFinish}
          >
            <Text className="text-white text-lg font-semibold">
              Complete Setup ✓
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
