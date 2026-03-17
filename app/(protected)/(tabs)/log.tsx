import type { SymptomLog, Symptoms, WaterIntake } from "@/components/types/all_types";
import { useAuth } from "@/context/authContent";
import { getSymptomLogByDate, saveSymptomLog } from "@/services/symptomLogService";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ── Constants ─────────────────────────────────────────────────────────────────

const ALL_SYMPTOMS: Symptoms[] = [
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
];

const SEVERITY_OPTIONS = [
  {
    value: "mild",
    label: "Mild",
    color: "#6B8F71",
    bg: "#EDF4EE",
    desc: "Noticeable but manageable",
  },
  {
    value: "moderate",
    label: "Moderate",
    color: "#D4842A",
    bg: "#FEF6EC",
    desc: "Affecting daily activities",
  },
  {
    value: "severe",
    label: "Severe",
    color: "#E05C7A",
    bg: "#FDF0F3",
    desc: "Needs medical attention",
  },
] as const;

const MOOD_OPTIONS = [
  { value: "happy", label: "Happy" },
  { value: "neutral", label: "Neutral" },
  { value: "anxious", label: "Anxious" },
  { value: "irritable", label: "Irritable" },
  { value: "sad", label: "Sad" },
] as const;

const WATER_OPTIONS: { value: WaterIntake; label: string }[] = [
  { value: "less_than_1L", label: "< 1L" },
  { value: "1_to_2L", label: "1–2L" },
  { value: "2_to_3L", label: "2–3L" },
  { value: "more_than_3L", label: "> 3L" },
];

const DURATION_OPTIONS = [
  "< 1 hour",
  "1–2 hours",
  "A few hours",
  "All day",
  "Ongoing",
];

const PAIN_LOCATIONS = [
  "Lower back",
  "Upper back",
  "Abdomen",
  "Pelvis",
  "Head",
  "Legs",
  "Chest",
  "Hips",
  "Neck",
  "Shoulders",
];

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  children: React.ReactNode;
}) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center mb-3 space-x-2">
        <View className="w-7 h-7 rounded-full bg-background items-center justify-center">
          <Ionicons name={icon} size={14} color="#6B8F71" />
        </View>
        <Text className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}

// ── Pain level slider (manual steps) ─────────────────────────────────────────

function PainScale({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  function getColor(level: number) {
    if (level <= 3) return "#6B8F71";
    if (level <= 6) return "#D4842A";
    return "#E05C7A";
  }

  return (
    <View>
      <View className="flex-row justify-between mb-2">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <TouchableOpacity
            key={n}
            onPress={() => onChange(n)}
            className="items-center"
            style={{ width: 28 }}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor:
                  value === n
                    ? getColor(n)
                    : value && n <= value
                      ? `${getColor(n)}33`
                      : "#F1EFE9",
                borderWidth: value === n ? 0 : 0,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: value === n ? "700" : "500",
                  color:
                    value === n
                      ? "#fff"
                      : value && n <= value
                        ? getColor(n)
                        : "#94A3B8",
                }}
              >
                {n}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      <View className="flex-row justify-between">
        <Text className="text-[10px] text-[#94A3B8]">No pain</Text>
        <Text className="text-[10px] text-[#94A3B8]">Severe</Text>
      </View>
    </View>
  );
}

// ── Sleep hours picker ────────────────────────────────────────────────────────

function SleepPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  const HOURS = [3, 4, 5, 6, 7, 8, 9, 10];
  return (
    <View className="flex-row flex-wrap gap-2">
      {HOURS.map((h) => (
        <TouchableOpacity
          key={h}
          onPress={() => onChange(h)}
          className={`px-4 py-2 rounded-full border ${
            value === h
              ? "bg-[#6B8F71] border-[#6B8F71]"
              : "bg-[#F8F7F4] border-[#E2E0DA]"
          }`}
        >
          <Text
            className={`text-sm font-medium ${value === h ? "text-white" : "text-[#475569]"}`}
          >
            {h}h
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────────────────────

type FormState = Omit<
  SymptomLog,
  "id" | "user_id" | "created_at" | "updated_at"
>;

export default function SymptomLogScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState<FormState>({
    date: today,
    symptoms: [],
    pregnancy_week: 22,
    severity: null,
    duration: null,
    notes: null,
    pain_level: null,
    pain_location: null,
    mood: null,
    sleep_hours: null,
    water_intake: null,
  });

  const [showPainLocations, setShowPainLocations] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [loading, setLoading] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((p) => ({ ...p, [key]: value }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  }

  function toggleSymptom(s: Symptoms) {
    const arr = form.symptoms;
    set("symptoms", arr.includes(s) ? arr.filter((x) => x !== s) : [...arr, s]);
  }

  function validate() {
    const e: typeof errors = {};
    if (form.symptoms.length === 0)
      e.symptoms = "Please select at least one symptom.";
    if (!form.severity) e.severity = "Please select severity.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) {
      return;
    }

    if (!user?.id) {
      Alert.alert("Error", "User not authenticated. Please sign in again.");
      return;
    }

    setLoading(true);
    try {
      // Check if a log already exists for today
      const existingLog = await getSymptomLogByDate(user.id, form.date);

      let result: SymptomLog;
      if (existingLog) {
        // For now, we'll save as a new entry each time
        // In the future, you could implement update logic here
        result = await saveSymptomLog(user.id, form);
      } else {
        result = await saveSymptomLog(user.id, form);
      }

      console.log("✅ Symptom log saved:", result.id);

      Alert.alert(
        "Log Saved ✓",
        "Your symptoms have been recorded. We'll keep an eye on patterns for you.",
        [{ text: "Done", onPress: () => router.back() }],
      );
    } catch (error: any) {
      console.error("Error saving symptom log:", error);
      Alert.alert(
        "Error",
        error.message || "Failed to save symptom log. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const hasPain = form.pain_level !== null && form.pain_level > 0;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View
        className="flex-row items-center justify-between px-2 bg-background"
        style={{ paddingTop: insets.top + 12, paddingBottom: 12 }}
      >
        <View className="items-center">
          <Text className="text-base font-bold text-[#0F172A]">
            Log Symptoms
          </Text>
          <Text className="text-xs text-[#94A3B8]">
            Week {form.pregnancy_week}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingBottom: 48,
          paddingTop: 8,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Date banner ── */}
        <View
          className="bg-white rounded-2xl px-2 py-3 flex-row items-center justify-between mb-6"
          style={{
            shadowColor: "#0F172A",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <View className="flex-row items-center space-x-2">
            <Ionicons name="calendar-outline" size={16} color="#6B8F71" />
            <Text className="text-sm font-medium text-[#0F172A]">
              {new Date(form.date).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </Text>
          </View>
          <View className="px-3 py-1 rounded-full bg-[#E8EFE9]">
            <Text className="text-xs font-semibold text-[#6B8F71]">Today</Text>
          </View>
        </View>

        {/* ── 1. Symptoms ── */}
        <Section title="Symptoms" icon="medical-outline">
          <View className="flex-row flex-wrap gap-2">
            {ALL_SYMPTOMS.map((s) => {
              const active = form.symptoms.includes(s);
              return (
                <TouchableOpacity
                  key={s}
                  onPress={() => toggleSymptom(s)}
                  activeOpacity={0.75}
                  className={`flex-row items-center px-3 py-2 rounded-full border ${
                    active
                      ? "bg-[#6B8F71] border-[#6B8F71]"
                      : "bg-white border-[#E2E0DA]"
                  }`}
                  style={
                    !active
                      ? {
                          shadowColor: "#0F172A",
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.04,
                          shadowRadius: 3,
                          elevation: 1,
                        }
                      : undefined
                  }
                >
                  <Text
                    className={`text-xs font-medium ${active ? "text-white" : "text-[#475569]"}`}
                  >
                    {s}
                  </Text>
                  {active && (
                    <Ionicons
                      name="checkmark"
                      size={11}
                      color="#fff"
                      style={{ marginLeft: 3 }}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.symptoms && (
            <Text className="text-red-500 text-xs mt-2">{errors.symptoms}</Text>
          )}
        </Section>

        {/* ── 2. Severity ── */}
        <Section title="Severity" icon="stats-chart-outline">
          <View className="space-y-2">
            {SEVERITY_OPTIONS.map((opt) => {
              const active = form.severity === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => set("severity", opt.value)}
                  activeOpacity={0.8}
                  className={`flex-row items-center px-4 py-3 mb-2 rounded-xl border ${
                    active ? "border-transparent" : "bg-white border-[#E2E0DA]"
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: opt.bg,
                          borderColor: opt.color,
                          borderWidth: 1.5,
                        }
                      : {}
                  }
                >
                  <View
                    className="w-3 h-3 rounded-full mr-3"
                    style={{ backgroundColor: active ? opt.color : "#CBD5E1" }}
                  />
                  <View className="flex-1">
                    <Text
                      className={`text-sm font-semibold ${active ? "text-[#0F172A]" : "text-[#475569]"}`}
                    >
                      {opt.label}
                    </Text>
                    <Text className="text-xs text-[#94A3B8]">{opt.desc}</Text>
                  </View>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={opt.color}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          {errors.severity && (
            <Text className="text-red-500 text-xs mt-2">{errors.severity}</Text>
          )}
        </Section>

        {/* ── 3. Duration ── */}
        <Section title="Duration" icon="time-outline">
          <View className="flex-row flex-wrap gap-2">
            {DURATION_OPTIONS.map((d) => {
              const active = form.duration === d;
              return (
                <TouchableOpacity
                  key={d}
                  onPress={() => set("duration", active ? null : d)}
                  className={`px-4 py-2 rounded-full border ${
                    active
                      ? "bg-[#6B8F71] border-[#6B8F71]"
                      : "bg-white border-[#E2E0DA]"
                  }`}
                >
                  <Text
                    className={`text-xs font-medium ${active ? "text-white" : "text-[#475569]"}`}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Section>

        {/* ── 4. Pain ── */}
        <Section title="Pain Level" icon="pulse-outline">
          <View
            className="bg-white rounded-2xl p-4 mb-3"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xs text-[#64748B]">
                {form.pain_level === null
                  ? "Tap a number to rate your pain"
                  : `Pain level: ${form.pain_level}/10`}
              </Text>
              {form.pain_level !== null && (
                <TouchableOpacity
                  onPress={() => {
                    set("pain_level", null);
                    set("pain_location", null);
                  }}
                >
                  <Text className="text-xs text-[#94A3B8]">Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            <PainScale
              value={form.pain_level}
              onChange={(v) => {
                set("pain_level", v);
                if (v > 0) setShowPainLocations(true);
              }}
            />
          </View>

          {/* Pain location */}
          {hasPain && (
            <View>
              <Text className="text-xs text-[#64748B] mb-2">
                Where is the pain?
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {PAIN_LOCATIONS.map((loc) => {
                  const active = form.pain_location === loc;
                  return (
                    <TouchableOpacity
                      key={loc}
                      onPress={() => set("pain_location", active ? null : loc)}
                      className={`px-3 py-1.5 rounded-full border ${
                        active
                          ? "bg-[#E05C7A] border-[#E05C7A]"
                          : "bg-white border-[#E2E0DA]"
                      }`}
                    >
                      <Text
                        className={`text-xs font-medium ${active ? "text-white" : "text-[#475569]"}`}
                      >
                        {loc}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </Section>

        {/* ── 5. Mood ── */}
        <Section title="Mood" icon="happy-outline">
          <View className="flex-row justify-between">
            {MOOD_OPTIONS.map((m) => {
              const active = form.mood === m.value;
              return (
                <TouchableOpacity
                  key={m.value}
                  onPress={() => set("mood", active ? null : m.value)}
                  className={`items-center px-2 py-3 rounded-2xl flex-1 mx-1 border ${
                    active
                      ? "bg-[#E8EFE9] border-[#6B8F71]"
                      : "bg-white border-[#E2E0DA]"
                  }`}
                >
                  <Text
                    className={`text-[10px] font-medium ${active ? "text-[#6B8F71]" : "text-[#94A3B8]"}`}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Section>

        {/* ── 6. Sleep ── */}
        <Section title="Sleep Hours" icon="moon-outline">
          <SleepPicker
            value={form.sleep_hours}
            onChange={(v) => set("sleep_hours", v)}
          />
          {form.sleep_hours !== null && (
            <Text className="text-xs text-[#94A3B8] mt-2">
              {form.sleep_hours < 6
                ? "⚠️ Less than recommended. Try to rest more."
                : form.sleep_hours >= 8
                  ? "✅ Great sleep! Keep it up."
                  : "👍 Decent rest. Aim for 8+ hours when possible."}
            </Text>
          )}
        </Section>

        {/* ── 7. Water intake ── */}
        <Section title="Water Intake" icon="water-outline">
          <View className="flex-row gap-2">
            {WATER_OPTIONS.map((w) => {
              const active = form.water_intake === w.value;
              return (
                <TouchableOpacity
                  key={w.value}
                  onPress={() => set("water_intake", active ? null : w.value)}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    active
                      ? "bg-[#2AACCC] border-[#2AACCC]"
                      : "bg-white border-[#E2E0DA]"
                  }`}
                >
                  <Text style={{ fontSize: 16, marginBottom: 2 }}>💧</Text>
                  <Text
                    className={`text-xs font-semibold ${active ? "text-white" : "text-[#475569]"}`}
                  >
                    {w.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Section>

        {/* ── 8. Notes ── */}
        <Section title="Notes" icon="create-outline">
          <View
            className="bg-white rounded-2xl p-4"
            style={{
              shadowColor: "#0F172A",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <TextInput
              className="text-sm text-[#0F172A] leading-5"
              placeholder="Any additional details about how you're feeling today..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              style={{ minHeight: 90, textAlignVertical: "top" }}
              value={form.notes ?? ""}
              onChangeText={(v) => set("notes", v || null)}
            />
          </View>
        </Section>

        {/* ── Save button ── */}
        <TouchableOpacity
          onPress={handleSave}
          activeOpacity={0.85}
          className="bg-[#6B8F71] py-4 rounded-2xl items-center mt-2"
          disabled={loading}
          style={{
            shadowColor: "#6B8F71",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10,
            elevation: 5,
          }}
        >
          {loading ? (
            <ActivityIndicator color="white" size="large" />
          ) : (
            <Text className="text-white text-base font-bold">
              Save Symptom Log
            </Text>
          )}
        </TouchableOpacity>

        {/* Disclaimer */}
        <View className="flex-row items-center justify-center mt-5 space-x-1">
          <Ionicons name="shield-checkmark-outline" size={12} color="#94A3B8" />
          <Text className="text-[10px] text-[#94A3B8] text-center">
            Your health data is private and encrypted.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
