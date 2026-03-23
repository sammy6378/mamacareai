import {
  PregnancyJourneySchema,
  PregnancyJourneyInput,
} from "@/lib/validations";
import Input from "@/components/ui/Input";
import OnboardingHeader from "@/components/ui/OnboardingHeader";
import SelectOption from "@/components/ui/Selectoption";
import { useOnboardingStore } from "@/store/store";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ── Constants ─────────────────────────────────────────────────────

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

// ── Screen ────────────────────────────────────────────────────────

export default function PregnancyJourneySetup() {
  const { pregnancyJourney, setPregnancyJourney, goNext, goBack } =
    useOnboardingStore();

  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PregnancyJourneyInput>({
    resolver: zodResolver(PregnancyJourneySchema),
    defaultValues: {
      pregnancy_stage: pregnancyJourney.pregnancy_stage ?? null,
      total_pregnancies: pregnancyJourney.total_pregnancies ?? null,
      first_pregnancy: pregnancyJourney.first_pregnancy ?? false,
      trimester: pregnancyJourney.trimester ?? null,
      due_date: pregnancyJourney.due_date ?? null,
      current_week_of_pregnancy:
        pregnancyJourney.current_week_of_pregnancy ?? null,
    },
  });

  // watch pregnancy_stage to conditionally show pregnant-only fields
  const pregnancyStage = watch("pregnancy_stage");
  const isPregnant = pregnancyStage === "pregnant";

  function formatDate(iso: string | null) {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

 function onSubmit(data: PregnancyJourneyInput) {
   const normalized = {
     pregnancy_stage: data.pregnancy_stage ?? null,
     total_pregnancies: data.total_pregnancies ?? null,
     first_pregnancy: data.first_pregnancy ?? false,
     trimester: data.trimester ?? null,
     due_date: data.due_date ?? null,
     current_week_of_pregnancy: data.current_week_of_pregnancy ?? null,
   };

   setPregnancyJourney(normalized);
   goNext();
   router.push("/(protected)/profile/Dietarypreferences");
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

          {/* ── Pregnancy stage ─────────────────────────────────── */}
          <Controller
            control={control}
            name="pregnancy_stage"
            render={({ field: { value, onChange } }) => (
              <SelectOption
                label="Current Stage"
                options={STAGE_OPTIONS}
                selected={value}
                onSelect={(v) => {
                  onChange(v);
                  // clear pregnant-only fields when stage changes
                  if (v !== "pregnant") {
                    setValue("trimester", null);
                    setValue("due_date", null);
                    setValue("current_week_of_pregnancy", null);
                  }
                }}
                error={errors.pregnancy_stage?.message}
              />
            )}
          />

          {/* ── First pregnancy toggle ───────────────────────────── */}
          <Controller
            control={control}
            name="first_pregnancy"
            render={({ field: { value, onChange } }) => (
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
                  value={value ?? false}
                  onValueChange={onChange}
                  trackColor={{ false: "#E2E0DA", true: "#6B8F71" }}
                  thumbColor="#fff"
                />
              </View>
            )}
          />

          {/* ── Total pregnancies ────────────────────────────────── */}
          <Controller
            control={control}
            name="total_pregnancies"
            render={({ field: { value, onChange } }) => (
              <Input
                label="Total Pregnancies (including current)"
                placeholder="e.g. 1"
                keyboardType="number-pad"
                value={
                  value !== null && value !== undefined ? String(value) : ""
                }
                onChangeText={(v) => onChange(v ? parseInt(v, 10) : null)}
                error={errors.total_pregnancies?.message}
              />
            )}
          />

          {/* ── Pregnant-only fields ─────────────────────────────── */}
          {isPregnant && (
            <>
              {/* Trimester */}
              <Controller
                control={control}
                name="trimester"
                render={({ field: { value, onChange } }) => (
                  <SelectOption
                    label="Trimester"
                    options={TRIMESTER_OPTIONS}
                    selected={value}
                    onSelect={onChange}
                    error={errors.trimester?.message}
                  />
                )}
              />

              {/* Current week */}
              <Controller
                control={control}
                name="current_week_of_pregnancy"
                render={({ field: { value, onChange } }) => (
                  <Input
                    label="Current Week of Pregnancy"
                    placeholder="e.g. 20"
                    keyboardType="number-pad"
                    value={
                      value !== null && value !== undefined ? String(value) : ""
                    }
                    onChangeText={(v) => onChange(v ? parseInt(v, 10) : null)}
                    error={errors.current_week_of_pregnancy?.message}
                  />
                )}
              />

              {/* Due date picker */}
              <Controller
                control={control}
                name="due_date"
                render={({ field: { value, onChange } }) => (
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
                          value ? "text-[#0F172A]" : "text-[#94A3B8]"
                        }`}
                      >
                        {value ? formatDate(value) : "Select due date"}
                      </Text>
                      <Ionicons
                        name="calendar-outline"
                        size={20}
                        color="#94A3B8"
                      />
                    </TouchableOpacity>

                    {errors.due_date && (
                      <Text className="text-red-500 text-xs mt-1">
                        {errors.due_date.message}
                      </Text>
                    )}

                    {showDatePicker && (
                      <DateTimePicker
                        value={value ? new Date(value) : new Date()}
                        mode="date"
                        minimumDate={new Date()}
                        onChange={(_, date) => {
                          setShowDatePicker(false);
                          if (date) onChange(date.toISOString().split("T")[0]);
                        }}
                      />
                    )}
                  </View>
                )}
              />
            </>
          )}

          {/* ── Continue ─────────────────────────────────────────── */}
          <TouchableOpacity
            className="bg-[#6B8F71] py-4 rounded-xl items-center mt-2"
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

          {/* ── Back ─────────────────────────────────────────────── */}
          <TouchableOpacity
            className="items-center mt-4"
            onPress={() => {
              goBack();
              router.back();
            }}
            disabled={isSubmitting}
          >
            <Text className="text-[#94A3B8] text-sm">← Back</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
