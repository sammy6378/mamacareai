import { PregnancyJourney, PregnancyStage, Trimester } from "@/components/types/all_types";
import Input from "@/components/ui/Input";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import { useAuth } from "@/context/authContent";
import { useOnboardingStore } from "@/store/onboarding";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// ── Constants ─────────────────────────────────────────────────────────────────

const STAGE_OPTIONS = [
  { label: "🌱 Trying to Conceive", value: "trying_to_conceive" },
  { label: "🤰 Pregnant", value: "pregnant" },
  { label: "👶 Postpartum", value: "postpartum" },
  { label: "💚 Not Pregnant", value: "not_pregnant" },
];

const TRIMESTER_OPTIONS = [
  { label: "1st Trimester", value: "first" },
  { label: "2nd Trimester", value: "second" },
  { label: "3rd Trimester", value: "third" },
];

// ── Screen ────────────────────────────────────────────────────────────────────

export default function PregnancyJourneySetup() {
  const { user } = useAuth();
  const {
    pregnancyJourney,
    updatePregnancyJourney,
  } = useOnboardingStore();

  const [form, setForm] = useState<PregnancyJourney>({
    total_pregnancies: pregnancyJourney.total_pregnancies || null,
    pregnancy_stage: pregnancyJourney.pregnancy_stage || null,
    trimester: pregnancyJourney.trimester || null,
    due_date: pregnancyJourney.due_date || null,
    first_pregnancy: pregnancyJourney.first_pregnancy || false,
    current_week_of_pregnancy: pregnancyJourney.current_week_of_pregnancy || null,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof PregnancyJourney, string>>
  >({});
  const [loading, setLoading] = useState(false);

  function set<K extends keyof PregnancyJourney>(
    key: K,
    value: PregnancyJourney[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  const isPregnant = form.pregnancy_stage === "pregnant";

  function validate() {
    const e: typeof errors = {};
    if (!form.pregnancy_stage)
      e.pregnancy_stage = "Please select your current stage.";
    if (form.total_pregnancies !== null && form.total_pregnancies < 0)
      e.total_pregnancies = "Cannot be negative.";
    if (isPregnant) {
      if (!form.trimester) e.trimester = "Please select a trimester.";
      if (
        form.current_week_of_pregnancy !== null &&
        (form.current_week_of_pregnancy < 1 ||
          form.current_week_of_pregnancy > 42)
      )
        e.current_week_of_pregnancy = "Week must be between 1 and 42.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleNext() {
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      // Update Zustand store with pregnancy journey data
      updatePregnancyJourney("total_pregnancies", form.total_pregnancies);
      updatePregnancyJourney("pregnancy_stage", form.pregnancy_stage);
      updatePregnancyJourney("trimester", form.trimester);
      updatePregnancyJourney("due_date", form.due_date);
      updatePregnancyJourney("first_pregnancy", form.first_pregnancy);
      updatePregnancyJourney("current_week_of_pregnancy", form.current_week_of_pregnancy);

      console.log("✅ Pregnancy journey saved to store");
      router.push("/(protected)/profile/Dietarypreferences");
    } catch (error: any) {
      console.error("Error saving pregnancy journey:", error);
      Alert.alert("Error", error.message || "Failed to save pregnancy journey. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(iso: string | null) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#F3F1EC]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 48 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-14">
          <OnboardingHeader
            step={2}
            title="Your Pregnancy Journey"
            subtitle="This helps us tailor advice to your current stage."
          />

          {/* Pregnancy stage */}
          <SelectOption
            label="Current Stage"
            options={STAGE_OPTIONS}
            selected={form.pregnancy_stage}
            onSelect={(v) => {
              set("pregnancy_stage", v as PregnancyStage);
              // reset pregnancy-specific fields when stage changes
              if (v !== "pregnant") {
                set("trimester", null);
                set("due_date", null);
                set("current_week_of_pregnancy", null);
              }
            }}
            error={errors.pregnancy_stage}
          />

          {/* First pregnancy toggle */}
          <View className="flex-row items-center justify-between bg-[#F8F7F4] border border-[#E2E0DA] rounded-xl px-4 py-4 mb-5">
            <View className="flex-1 mr-3">
              <Text className="text-sm font-medium text-[#0F172A]">
                Is this your first pregnancy?
              </Text>
              <Text className="text-xs text-[#94A3B8] mt-0.5">
                Helps us provide first-time guidance
              </Text>
            </View>
            <Switch
              value={form.first_pregnancy}
              onValueChange={(v) => set("first_pregnancy", v)}
              trackColor={{ false: "#E2E0DA", true: "#6B8F71" }}
              thumbColor="#fff"
            />
          </View>

          {/* Total pregnancies */}
          <Input
            label="Total Pregnancies (including current)"
            placeholder="e.g. 1"
            keyboardType="number-pad"
            value={
              form.total_pregnancies !== null
                ? String(form.total_pregnancies)
                : ""
            }
            onChangeText={(v) =>
              set("total_pregnancies", v ? parseInt(v, 10) : null)
            }
            error={errors.total_pregnancies}
          />

          {/* Pregnant-only fields */}
          {isPregnant && (
            <>
              {/* Trimester */}
              <SelectOption
                label="Trimester"
                options={TRIMESTER_OPTIONS}
                selected={form.trimester}
                onSelect={(v) => set("trimester", v as Trimester)}
                error={errors.trimester}
              />

              {/* Current week */}
              <Input
                label="Current Week of Pregnancy"
                placeholder="e.g. 20"
                keyboardType="number-pad"
                value={
                  form.current_week_of_pregnancy !== null
                    ? String(form.current_week_of_pregnancy)
                    : ""
                }
                onChangeText={(v) =>
                  set("current_week_of_pregnancy", v ? parseInt(v, 10) : null)
                }
                error={errors.current_week_of_pregnancy}
              />

              {/* Due date picker */}
              <View className="mb-5">
                <Text className="text-sm font-medium text-[#0F172A] mb-1">
                  Due Date
                </Text>
                <TouchableOpacity
                  className="flex-row items-center bg-[#F8F7F4] border border-[#E2E0DA] rounded-xl px-4 h-14"
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.75}
                >
                  <Text
                    className={`flex-1 text-base ${
                      form.due_date ? "text-[#0F172A]" : "text-[#94A3B8]"
                    }`}
                  >
                    {form.due_date
                      ? formatDate(form.due_date)
                      : "Select due date"}
                  </Text>
                  <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={form.due_date ? new Date(form.due_date) : new Date()}
                    mode="date"
                    minimumDate={new Date()}
                    onChange={(_, date) => {
                      setShowDatePicker(false);
                      if (date)
                        set("due_date", date.toISOString().split("T")[0]);
                    }}
                  />
                )}
              </View>
            </>
          )}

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

          {/* Skip */}
          <TouchableOpacity
            className="items-center mt-4"
            onPress={() => router.push("/(protected)/profile/Profiledata")}
            disabled={loading}
          >
            <Text className="text-[#94A3B8] text-sm">Skip for now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
