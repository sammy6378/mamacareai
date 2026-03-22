import type {
  BloodGroup,
  HealthConditions,
} from "@/components/types/all_types";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import TagInput from "@/components/ui/TagInput";
import { useAuth } from "@/context/authContext";
import { sendEmailVerification } from "@/services/authService";
import { createProfile, saveHealthBackground } from "@/services/profileService";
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
  const { user } = useAuth();
  const {
    healthConditions,
    updateHealthConditions,
    pregnancyJourney,
    dietaryPreferences,
  } = useOnboardingStore();

  const [form, setForm] = useState<HealthConditions>({
    preexisting_conditions: healthConditions.preexisting_conditions || [],
    allergies: healthConditions.allergies || [],
    blood_group: healthConditions.blood_group || null,
    previous_pregnancy_conditions:
      healthConditions.previous_pregnancy_conditions || [],
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof HealthConditions, string>>
  >({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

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

  async function handleFinish() {
    if (!validate()) {
      return;
    }

    if (!user?.id) {
      Alert.alert("Error", "User not authenticated. Please sign in again.");
      return;
    }

    setLoading(true);
    try {
      // Update Zustand store with health conditions
      updateHealthConditions(
        "preexisting_conditions",
        form.preexisting_conditions,
      );
      updateHealthConditions("allergies", form.allergies);
      updateHealthConditions("blood_group", form.blood_group);
      updateHealthConditions(
        "previous_pregnancy_conditions",
        form.previous_pregnancy_conditions,
      );

      console.log("✅ Health conditions saved to store");

      // Create profile from all collected data (FINAL STEP)
      const profileData = {
        email: user.email || "",
        full_name: user.user_metadata?.full_name || "",
        age: profile.age || null,
        phone: profile.phone || "",
        location: profile.location || "",
        gender: profile.gender || "female",
      };

      await createProfile(user.id, profileData);
      console.log("✅ Profile created and saved to Supabase");

      // Save health background to Supabase
      await saveHealthBackground(user.id, {
        pregnancy_journey: pregnancyJourney as any,
        dietary_preferences: dietaryPreferences as any,
        health_conditions: form,
      });

      console.log("✅ Health background saved to Supabase");

      // Send email verification after onboarding is complete
      if (user.email) {
        try {
          await sendEmailVerification(user.email);
          console.log("✅ Email verification sent");
        } catch (emailError) {
          console.error("⚠️ Email verification sending failed:", emailError);
          // Don't fail the onboarding if email sends fails
        }
      }

      // Show success screen
      setDone(true);
    } catch (error: any) {
      console.error("Error finishing onboarding:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to complete setup. Please try again.",
      );
    } finally {
      setLoading(false);
    }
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

        <View className="bg-[#E8EFE9] rounded-xl px-4 py-3 mb-8">
          <Text className="text-[#6B8F71] text-xs font-semibold text-center mb-1">
            📧 Check your inbox
          </Text>
          <Text className="text-[#475569] text-xs text-center">
            We&apos;ve sent a verification email. Click the link to confirm your
            account.
          </Text>
        </View>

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
            disabled={loading}
          >
            {loading ? (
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
